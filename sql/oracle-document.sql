-- =============================================================================
-- Oracle SQL queries reference (extracted from merged_all_queries.sql screenshots)
-- Source: ui/support/fixtures/claims/merged_all_queries.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- What problem these queries solve
-- -----------------------------------------------------------------------------

-- The copy under ui/support/fixtures/claims/ is untracked and not referenced by
-- any test code. medical.fixtures.ts only wires Playwright page utils — it does
-- not run these SQL queries.
--
-- When automating or manually testing myCigna claims, you need members/accounts
-- that have very specific backend data:
--   - A medical claim in a certain status (paid, in-process, surcharge, etc.)
--   - Pharmacy benefits with certain STC codes (88–92)
--   - Accumulators, deductibles, COBRA, grace period, HSA, dental office,
--     provider flags, etc.
--
-- These queries hit backend databases (mostly Oracle) to:
--   1. Find users/accounts/claims that match a scenario
--   2. Validate what the app should show (benefit amounts, claim status, member keys)
--   3. Debug when a test user's data doesn't look right in the UI
--
-- They are data-discovery and validation scripts, not application code.

-- -----------------------------------------------------------------------------
-- What kinds of queries are in there
-- -----------------------------------------------------------------------------

-- Category                  | Example file names                              | Typical tables / schemas
-- --------------------------|------------------------------------------------|--------------------------------------------------
-- Members & demographics    | CCDR_HEV MART_MEM.sql, ccdr_mem.sql,           | HEV_MART.MEMBR, ccdm_mstr.MEMBR_DIM,
--                           | Facets_Member_Flow.sql                         | odsstage.drvd_meme_member
-- Benefits & pharmacy       | cif_ben_query.sql, cif_PHARMACY.sql,           | CIF_SM_O.SM_CLNT_BEN, SM_BEN_DTL,
--                           | cif_SM_Ben_Pharmacy_query.sql                  | SM_BEN_SRVC_HIPAA
-- Accumulators              | cif_accum.sql,                                 | Accumulator / plan-year tables
--                           | Facets_Mycigna_Accums_Source.sql               |
-- Medical claims            | CLAIM QUERY.sql, CLMRDS_*.sql, t_claim dtl.sql | CLMRDS_MS_O.RDS_MED_CLM,
--                           |                                                | tibmart_o.TIBMART_CLAIM_dtl
-- Dental                    | DHMO_CLM.sql,                                  | EAS_CLAIM.DHMO_CLM,
--                           | Dental Office_webint_swapna.sql                  | dental office/provider tables
-- Facets / product config   | cmc_*.sql, CMC_NWPR_RELATION.sql               | FACETSDB.* plan/product/network tables
-- Providers                 | CLMRDS_Provider.sql, Web_prov.sql              | Billing provider, NPI, TIN lookups
-- Wellness / incentives     | RDS_GET_ACCNT_BEN_GOAL*.sql                    | Account benefit goals, incentive programs
-- Eligibility / coverage    | cif_cvrg.sql, cif_cust_cobra.sql,              | Coverage, COBRA, grace period
--                           | cif_cust_grace.sql                             |

-- There are 200+ separate query files in the merge (22k lines total). Naming prefixes mean roughly:
--   CIF / SM — client benefit and service management (Facets/CIF source)
--   CLMRDS — claims data store (medical claim events/status)
--   TIBMART — claims/member mart
--   HEV_MART / CCDR — member/individual enterprise data
--   CMC / FACETSDB — plan/product/network configuration
--   CHRDS — correspondence, precert, auth/referral

-- How a typical query is structured
-- Most follow the same pattern:
--   1. SELECT — columns you care about (many commented out as a menu)
--   2. FROM / JOIN — backend tables
--   3. WHERE — a few active filters + many commented optional filters
--   4. ORDER BY — sort results
--
-- You uncomment/adjust filters until you get the member, account, or claim you need,
-- then use those IDs in a test fixture or manual login.

-- -----------------------------------------------------------------------------
-- SQL keywords used in merged_all_queries.sql
-- (beyond LIKE, TRIM, SUBSTRING, SELECT, ORDER BY, ASC, DESC, FROM, WHERE, AND, ON)
-- Note: The file uses SUBSTR, not SUBSTRING (no SUBSTRING occurrences found).
-- -----------------------------------------------------------------------------

-- Query structure
-- Keyword                              | Notes
-- -------------------------------------|--------------------------------------------------
-- DISTINCT                             | Very common (SELECT DISTINCT, also SUM(DISTINCT ...))
-- AS                                   | Column/table aliases
-- *                                    | Wildcard selects (select *, a.*)
-- JOIN                                 | Generic join
-- INNER JOIN                           | Common
-- LEFT JOIN / LEFT OUTER JOIN / OUTER JOIN | Left-side joins
-- INNER, LEFT, OUTER                   | Join modifiers
-- GROUP BY                             | Aggregation
-- HAVING                               | Post-aggregate filter
-- UNION                                | Combine result sets (no UNION ALL found)

-- Filtering / logic operators
-- Keyword / operator                   | Notes
-- -------------------------------------|--------------------------------------------------
-- IN                                   | Value list filter
-- NOT IN                               | Exclusion list
-- IS NULL / IS NOT NULL                | Null checks
-- NOT LIKE                             | Pattern exclusion
-- NOT EXISTS                           | Subquery exclusion (rare)
-- NOT                                  | Standalone negation (<>, not in, etc.)
-- OR                                   | Alternative conditions
-- BETWEEN                              | Range filter
-- EXISTS                               | Subquery existence (rare)
-- <> / !=                              | Not equal
-- =, >, >=, <, <=                      | Comparison operators

-- Conditional expressions
-- Keyword                              | Notes
-- -------------------------------------|--------------------------------------------------
-- CASE                                 | Conditional logic
-- WHEN                                 | Case branch
-- THEN                                 | Case result
-- ELSE                                 | Default branch
-- END                                  | Closes CASE

-- String / date / numeric functions (Oracle-style)
-- Function                             | Notes
-- -------------------------------------|--------------------------------------------------
-- SUBSTR                               | Used instead of SUBSTRING
-- TO_DATE                              | Date parsing
-- TO_TIMESTAMP                         | Timestamp parsing
-- TO_CHAR                              | Format to string
-- TO_NUMBER                            | Mostly in comments
-- NVL                                  | Null replacement
-- NULLIF                               | Null if equal
-- DECODE                               | Oracle conditional
-- CONCAT                               | String concat function
-- UPPER                                | Uppercase
-- RTRIM                                | Right trim (no LTRIM)
-- LPAD                                 | Left pad
-- REPLACE                              | String replace
-- LENGTH / LEN                         | String length (rare)
-- COUNT                                | Aggregate
-- SUM                                  | Aggregate
-- MIN / MAX                            | Aggregates
-- TRUNC                                | Truncate date/number
-- ADD_MONTHS                           | Date math
-- MONTHS_BETWEEN                       | Date diff
-- EXTRACT                              | Extract year/month from date
-- SYSDATE                              | Current date
-- ABS / FLOOR                          | Math
-- YEAR / DAY                           | Date parts (via EXTRACT or literals)
-- CAST                                 | Type cast (rare)
-- ||                                   | String concatenation operator (~204 uses)

-- Sorting / paging
-- Keyword                              | Notes
-- -------------------------------------|--------------------------------------------------
-- NULLS LAST                           | Null ordering
-- FETCH FIRST                          | Row limit
-- ROWS / ONLY                          | Used with FETCH FIRST ... ROWS ONLY

-- DML / PL/SQL (minimal — only a couple spots)
-- Keyword                              | Notes
-- -------------------------------------|--------------------------------------------------
-- UPDATE                               | 2 update statements
-- SET                                  | Used in UPDATE ... SET
-- DECLARE / BEGIN / END / COMMIT        | One PL/SQL block calling a stored proc
-- ROWNUM                               | Commented only

-- Not used (or essentially absent)
-- SUBSTRING, LOWER, LTRIM, AVG, ROUND, COALESCE, UNION ALL, RIGHT JOIN,
-- CROSS JOIN, FULL JOIN, LIMIT, TOP, WITH (CTE), OVER, ROW_NUMBER, LAG,
-- REGEXP_*, INSERT, DELETE, MERGE, PIVOT, INTERSECT, MINUS, LISTAGG

-- =============================================================================
-- Example queries from merged_all_queries.sql
-- =============================================================================

-- -------------------------------------------------------------------------
-- FILE: benefit_c_1.sql
-- -------------------------------------------------------------------------

select distinct POLICY_BENEFIT_KEY
from tibmart_o.tibmart_benefit_d a
where
policy_nbr is not null
and policy_benefit_key like '0061%MX%'
--and srvc_type_cd not like '30%'
and benefit_ntwk_ctgry_cd = '1'
and BENEFIT_END_DTTM > '20180101'
and benefit_type_cd <> 'I'
and mem_key is null
and policy_benefit_key not in
(select b.policy_benefit_key
from tibmart_o.tibmart_benefit_d b
where
b.policy_nbr is not null
and b.policy_benefit_key like '0061%MX%'
--and b.srvc_type_cd not like '30%'
and b.benefit_ntwk_ctgry_cd = '0'
and b.BENEFIT_END_DTTM > '20180101'
and b.benefit_type_cd <> 'I'
and b.mem_key is null
)
order by a.policy_benefit_key

-- -------------------------------------------------------------------------
-- (benefit query — select distinct *)
-- -------------------------------------------------------------------------

select distinct *
--POLICY_BENEFIT_KEY,----POLICY_NBR,----BENEFIT_NM_NBR,
--BENEFIT_SEQ_NBR,--BENEFIT_NTWK_CD,--benefit_ntwk_ctgry_cd,
--BENEFIT_NM,
--BENEFIT_TYPE_CD,
--SRVC_TYPE_CD,
--BENEFIT_NTWK_NM,
--BENEFIT_START_DTTM,
--BENEFIT_END_DTTM,
--INDUSTRY_QUAL_CD,
--INDUSTRY_CD,
--MSG1_TXT,
--msg2_txt,
--benefit_nm_short_txt,
--LOAD_LAST_UPDT_DT
from tibmart_o.tibmart_benefit_d
where
policy_nbr is not null
--
--policy_nbr in ('00616469','00616594')
--
--(
--'00617250',
--'00617251',
--'00617252')
and policy_benefit_key like '00618393:MHRA0001:A001%'
--Telehealth
--('00616298:MPP00002:A001%', '00616300:MPP00001:A001', '00616267:MOAP0001:A003')
--and benefit_nm like '%PHYSICAL THERAPY%'
--and BENEFIT_SEQ_NBR in ('1025', '1046', '1002')
--and benefit_nm_short_txt like '%SP%'
and srvc_type_cd = '98'
and benefit_ntwk_ctgry_cd = '1'
--and benefit_key like '%00107197%'
--and benefit_start_DTTM >= '20160101'
--and BENEFIT_END_DTTM > '20180101'
and benefit_type_cd <> 'I'
--AND (benefit_start_DTTM >= TO_TIMESTAMP(
-- '12/15/2015 12:00:00.000 AM', 'fmMMfm/fmDDfm/YYYY fmHH12fm:MI:SS.FF AM'))
and mem_key is null
--and monetary_amt > '0'
order by policy_benefit_key, benefit_seq_nbr--, benefit_ntwk_cd
--order by Load_Last_Updt_dt desc

-- -------------------------------------------------------------------------
-- FILE: CCDR_HEV MART_MEM.sql
-- -------------------------------------------------------------------------

Select IND.INDIV_ENTERPRISE_ID, MEM.SUBSCRBR_NUM, MEM.MEMBR_NUM, IND.SSN, IND.BRTH_DT, IND.GENDR_CD, IND.FRST_NM, IND.LAST_NM,
MEM.PID, MEM.ACCT_NUM, MEM.MEMBR_RELSHP_CD
from HEV_MART.INDIV IND
JOIN HEV_MART.MEMBR MEM ON (IND.INDIV_ENTERPRISE_ID=MEM.INDIV_ENTERPRISE_ID)
where
--MEM.acct_num like '1402084%'
substr(membr_num,1,9) in
('975004803',
'975004804',
'975007090')
--MEM.SUBSCRBR_NUM Like '91310201701%'

--IND.SSN like '915100909%'

--IND.INDIV_ENTERPRISE_ID Like '677910%'

order by MEM.SUBSCRBR_NUM, MEM.MEMBR_NUM

-- -------------------------------------------------------------------------
-- FILE: ccdr_mem_new query.sql
-- -------------------------------------------------------------------------

SELECT DISTINCT
MEM.ACCT_NUM,
MBEN.BEN_OPT_CD,
--MBEN.CLIENT_BEN_ID,
MEM.MEMBR_NUM,
MEM.PID,
MEM.INDIV_ENTERPRISE_ID,
MBEN.MEMBR_BEN_EFF_DT,
MBEN.MEMBR_BEN_EXPIR_DT,
IND.SSN,
IND.LAST_NM,
IND.FRST_NM,
IND.GENDR_CD,
MEM.MEMBR_RELSHP_CD
FROM HEV_MART.MEMBR MEM
INNER JOIN HEV_MART.INDIV IND ON (IND.INDIV_ENTERPRISE_ID=MEM.INDIV_ENTERPRISE_ID)
INNER JOIN HEV_MART.MEMBR_BEN MBEN ON (MEM.MEMBR_NUM = MBEN.MEMBR_NUM)
WHERE MEM.MEMBR_NUM LIKE '10786051%'
order by MEM.ACCT_NUM,
MBEN.BEN_OPT_CD,
MEM.MEMBR_NUM
--MBEN.CLIENT_BEN_ID

-- -------------------------------------------------------------------------

select distinct MDIM.ACCT_NUM, MDIM.SUBSCRBR_NUM, MDIM.MEMBR_NUM, MDIM.PID, INDD.INDIV_ENTERPRISE_ID, MDIM.SSN,
MDIM.LAST_NM, MDIM.FRST_NM, MDIM.GENDER_CD, MDIM.MEMBR_RELSHP_CD, MDIM.MID_NM, MDIM.BRTH_DT
From CCDM_MSTR.INDIV_DIM INDD inner join CCDM_MSTR.INDIV_FACT INDF ON
INDF.INDIV_KEY = INDD.INDIV_KEY inner join CCDM_MSTR.MEMBR_DIM MDIM ON
MDIM.MEMBR_KEY = INDF.MEMBR_KEY
where MDIM.SUBSCRBR_NUM IN (
select distinct MDIM.SUBSCRBR_NUM from CCDM_MSTR.MEMBR_DIM MDIM
where

--INDD.INDIV_ENTERPRISE_ID like '1036817%'

--substr(MDIM.SUBSCRBR_NUM,2,9) in ('100684909')

MDIM.SSN in ('975004216')



-- '915080413'


)

order by MDIM.SUBSCRBR_NUM asc

-- -------------------------------------------------------------------------
-- FILE: CED_PCP_Query.txt
-- -------------------------------------------------------------------------

SELECT distinct A.EMP_ID AS SSN, TRIM(A.MEMBR_FST_NM) AS FST_NM, TRIM(A.MEMBR_LST_NM) AS LST_NM, A.MEMBR_UNQ_ID,

A.REL_CD, A.DOB, A.ACCT_NUM, A.CED_MEM_PRSN_ID, A.SRT_MEMBR_EFF_DT, A.SRT_MEMBR_CAN_DT , B.*

FROM
ABQM.ELIGIBLE_LOCATOR A, GXO1.SB_AT_MEM_PCP_H B

WHERE
A.EMP_ID IS NOT NULL

AND A.CED_MEM_PRSN_ID = B.MEMBR_PERSN_ID

AND B.PROV_ID IS NOT NULL

ORDER BY B.LAST_TIMESTMP DESC, A.EMP_ID, A.REL_CD

-- -------------------------------------------------------------------------
-- FILE: CHCP patient search.sql
-- -------------------------------------------------------------------------

select * from CIF_EM_O.EM_BEN_SRVC_HIPAA A INNER JOIN CIF_EM_O.EM_BEN_SRVC B
ON A.BEN_SRVC_ID=B.BEN_SRVC_ID --and A.ENTPR_BEN_SRVC_CD and B.
where --A.BEN_SRVC_NM Like 'PSY%'
  --A.BEN_SRVC_ID='PCPPNE'
  --
  --and
  --B.BEN_ACCT_NUM='1505040'
  -- and
A.HIPAA_SRVC_TYP_CD='A4'
and A.BEN_CIF_SRC_CD='8'

-- -------------------------------------------------------------------------
-- FILE: CHCP_CBH_Contracted Tin.sql
-- -------------------------------------------------------------------------

select ap.PARTY_NM,ap.PARTY_ID,pc.CNTRCT_NUM,PC.CNTRCT_TY_CD,BE.TIN from PTDM_O.PARTY ap
left outer join PTDM_O.PROV_CNTRCT pc on pc.CNTRCTR_KEY = ap.PARTY_KEY
left outer join PTDM_O.PROV_CNTRCT_CNTRCTE pcc on pc.cntrcte_key=pcc.CNTRCTE_KEY
left outer join PTDM_O.CNTRCTE ct on pcc.CNTRCTE_KEY=ct.CNTRCTE_KEY
left outer join PTDM_O.BUS_ENTTY BE on ct.BUS_ENTTY_KEY =BE.BUS_ENTTY_KEY where PARTY_ID in('CBH001' ,'CBH002') and TIN like '26'
order by TIN;
