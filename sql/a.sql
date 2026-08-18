1.Client_Tab
To check if account is present in DB2 tables
SELECT DISTINCT A.CLIENT_TY FROM GA1A.CLIENT A INNER JOIN GA1A.ACCT B ON
B.CASEPRO_CLIENT_ID = A.CASEPRO_CLIENT_ID WHERE B.ACCT_NUM = '1011129'

If client type is MAI/MAS-----No currency code

SELECT DISTINCT A.CLIENT_NM, A.CLIENT_EFF_DT, A.CLIENT_CAN_DT, E.CLIENT_TY_DESC
    , A.SUBMSN_MBR_ID_TY, A.RPT_MBR_ID_TY, A.RELIG_DESGTN_CD
FROM GA1A.ACCT B INNER JOIN GA1A.CLIENT A ON A.CASEPRO_CLIENT_ID = B.
    CASEPRO_CLIENT_ID LEFT OUTER JOIN GA1A.CLIENT_TY E ON E.CLIENT_TY = A.
    CLIENT_TY
WHERE (A.LAST_TIMESTMP = (SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.ACCT D INNER JOIN GA1A.CLIENT C ON
C.CASEPRO_CLIENT_ID = D.CASEPRO_CLIENT_ID WHERE D.ACCT_NUM = '1405036')) ORDER BY 2 ASC


Else NOR/SAR/INV

SELECT DISTINCT A.CLIENT_NM, A.CLIENT_EFF_DT, A.CLIENT_CAN_DT, E.CLIENT_TY_DESC
    , D.CRNCY_DESC, A.SUBMSN_MBR_ID_TY, A.RPT_MBR_ID_TY, A.RELIG_DESGTN_CD
FROM GA1A.ACCT B INNER JOIN GA1A.CLIENT A ON A.CASEPRO_CLIENT_ID = B.
    CASEPRO_CLIENT_ID INNER JOIN GA1A.CLIENT_BLLG_STMNT C ON C.
    CASEPRO_CLIENT_ID = A.CASEPRO_CLIENT_ID LEFT OUTER JOIN GA1A.CRNCY D ON D.
    CRNCY_CD = C.CRNCY_CD LEFT OUTER JOIN GA1A.CLIENT_TY E ON E.CLIENT_TY = A.
    CLIENT_TY
WHERE (A.LAST_TIMESTMP = (SELECT MAX(G.LAST_TIMESTMP) FROM GA1A.ACCT F INNER JOIN GA1A.CLIENT G ON F.
CASEPRO_CLIENT_ID = G.CASEPRO_CLIENT_ID WHERE F.ACCT_NUM = '1011129')) ORDER BY 2 ASC


1) GA1A.CRNCY

CRNCY_CD  CRNCY_DESC
CHAR(1)   CHAR(40)
0         US Paid - US Currency
1         Canadian Paid - Canadian Currency

2) GA1A.RELIG_DESGTN_CD

RELIG_DESGTN_CD  RELIG_DESGTN_DESC
CHAR(2)          CHAR(60)
NP               Non Profit Religious Client
CC               Contraceptive Coverage Only Client

3) GA1A.CLIENT_TY

CLIENT_TY  CLIENT_TY_DESC
CHAR(3)    CHAR(30)
NOR        Normal
MAS        Master Account - Small Group
MAI        Master Account - Individual
SAR        Shared Admin Repricing
INV        Individual/Conversion Non-HPS

10.MHSA_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.MHSA_BEN_EFF_DT, A.MHSA_BEN_CAN_DT,
  A.IN_OUT_NTWRK_CD, B.MHSA_TY_DESC, C.MHSA_TRTMNT_DESC, D.MHSA_PLN_OPT_DESC
FROM GA1A.MHSA_BEN_PLN A 
  LEFT OUTER JOIN GA1A.MHSA_TY B ON B.MHSA_TY = A.MHSA_TY
  LEFT OUTER JOIN GA1A.MHSA_TRTMNT_TY C ON C.MHSA_TRTMNT_TY = A.MHSA_TRTMNT_TY
  LEFT OUTER JOIN GA1A.MOD_MHSA_PLN_OPT D ON D.MHSA_PLN_OPT_CD = A.MHSA_PLN_OPT_CD
WHERE (A.LAST_TIMESTMP =(SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.MHSA_BEN_PLN E where
E.ACCT_NUM = '1011129' AND E.BEN_OPT_CD=A.BEN_OPT_CD AND E.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD
and E.MHSA_TY=A.MHSA_TY and E.MHSA_TRTMNT_TY=A.MHSA_TRTMNT_TY AND E.MHSA_PLN_OPT_CD=A.MHSA_PLN_OPT_CD))ORDER BY 1 ASC

and E.MHSA_TY=A.MHSA_TY and E.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD
and E.MHSA_TRTMNT_TY=A.MHSA_TRTMNT_TY and E.MHSA_PLN_OPT_CD=A.MHSA_PLN_OPT_CD)) ORDER BY 1 ASC

LAST_TIMESTMP =(SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.MHSA_BEN_PLN E where E.ACCT_NUM = '1405036' and E.BEN_OPT_CD=A.BEN_OPT_CD))
ORDER BY 1 ASC

SELECT DISTINCT A.BEN_OPT_CD, A.MHSA_BEN_EFF_DT, A.MHSA_BEN_CAN_DT,
    A.IN_OUT_NTWRK_CD, B.MHSA_TY_DESC, C.MHSA_TRTMNT_DESC, D.MHSA_PLN_OPT_DESC
FROM GA1A.MHSA_BEN_PLN A LEFT OUTER JOIN GA1A.MHSA_TY B ON B.MHSA_TY = A.MHSA_TY 
LEFT OUTER JOIN GA1A.MHSA_TRTMNT_TY C ON C.MHSA_TRTMNT_TY = A.MHSA_TRTMNT_TY 
LEFT OUTER JOIN GA1A.MOD_MHSA_PLN_OPT D ON D.MHSA_PLN_OPT_CD = A.MHSA_PLN_OPT_CD
WHERE (A.LAST_TIMESTMP = (SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.MHSA_BEN_PLN E where 
    E.ACCT_NUM = '1011130' and E.BEN_OPT_CD=A.BEN_OPT_CD and E.MHSA_TY=A.MHSA_TY 
    and E.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD and E.MHSA_TRTMNT_TY=A.MHSA_TRTMNT_TY 
    and E.MHSA_PLN_OPT_CD=A.MHSA_PLN_OPT_CD)) 
ORDER BY 1 ASC

Tables

1) GA1A.MHSA_TY

MHSA_TY  MHSA_TY_DESC
CHAR(4)  CHAR(40)
AA       Alcohol Abuse
DA       Drug Abuse
DETX     Detox
MH       Mental Health
MHAA     Mental Health/Alcohol Abuse
MHDA     Mental Health/Drug Abuse
MHSA     Mental Health/Substance Abuse
SA       Substance Abuse

2) GA1A.MHSA_TRTMNT_TY

MHSA_TRTMNT_TY  MHSA_TRTMNT_DESC
CHAR(2)         CHAR(35)
DT              Detox
GT              Group Therapy
IO              Intensive Outpatient
IP              Inpatient
OP              Outpatient
PH              Partial Hospital
RT              Residential Treatment

3) GA1A.MOD_MHSA_PLN_OPT

MHSA_PLN_OPT_CD  MHSA_PLN_OPT_DESC
CHAR(1)          CHAR(30)
1                Option 1 (Detox Only)
2                Option 2 (Low)
3                Option 3 (Medium)
4                Option 4 (High)
5                Option 5 (Buy Up Option 1)
6                Option 6 (Buy Up Option 2)

11.Vision_Tab
SELECT DISTINCT B.BEN_OPT_CD, A.VSN_PLN_OPT_DESC, B.VSN_BEN_EFF_DT,
    B.VSN_BEN_CAN_DT
FROM GA1A.VSN_BEN_PLN B LEFT OUTER JOIN GA1A.VSN_PLN_OPT A ON A.VSN_PLN_OPT_CD
    = B.PLN_OPT_CD
WHERE (B.LAST_TIMESTMP =(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.VSN_BEN_PLN C WHERE C.ACCT_NUM = '1011129' and
C.BEN_OPT_CD=B.BEN_OPT_CD
AND C.PLN_OPT_CD=B.PLN_OPT_CD)) ORDER BY 1 ASC

Table

1) GA1A.VSN_PLN_OPT

VSN_PLN_OPT_CD  VSN_PLN_OPT_DESC
CHAR(2)         CHAR(20)
1               Option 1 - High
2               Option 2 - Medium
3               Option 3 - Low +
4               Option 4 - Low

6    Schedule I
7    Schedule II
8    Schedule III
9    U & C

12.Rates_Billing
SELECT DISTINCT A.BEN_OPT_CD, A.BRNCH_CD, A.PREM_RT_EFF_DT, A.RT_TIER_OPT_CD,
    B.RT_TIER_OPT_DESC, A.BLLG_STMNT_CD
FROM GA1A.BRNCH_BEN_OPT_RT A INNER JOIN GA1A.RT_TIER_OPT B ON B.RT_TIER_OPT_CD
    = A.RT_TIER_OPT_CD
WHERE (A.LAST_TIMESTMP=(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.BRNCH_BEN_OPT_RT C WHERE C.ACCT_NUM ='1408006' and
C.BEN_OPT_CD=A.BEN_OPT_CD and C.BRNCH_CD =A.BRNCH_CD )) ORDER BY 1 ASC, 2 ASC

SELECT DISTINCT A.BEN_OPT_CD, A.BRNCH_CD, A.PREM_RT_EFF_DT, A.RT_TIER_OPT_CD,
    B.RT_TIER_OPT_DESC, A.BLLG_STMNT_CD
FROM GA1A.BRNCH_BEN_OPT_RT A LEFT OUTER JOIN GA1A.RT_TIER_OPT B
ON B.RT_TIER_OPT_CD = A.RT_TIER_OPT_CD
WHERE (A.LAST_TIMESTMP=(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.BRNCH_BEN_OPT_RT C WHERE C.ACCT_NUM ='1408006' and
C.BEN_OPT_CD=A.BEN_OPT_CD and C.BRNCH_CD =A.BRNCH_CD )) ORDER BY 1 ASC, 2 ASC

13.Ben_types
SELECT DISTINCT A.BEN_OPT_CD, A.IN_OUT_NTWRK_CD, A.BEN_TY, B.BEN_TY_DESC,
    A.BEN_PLAN_EFF_DT, A.BEN_PLAN_CAN_DT
FROM GA1A.MED_BEN_PLN A INNER JOIN GA1A.BEN_TY B ON B.BEN_TY = A.BEN_TY
WHERE (A.LAST_TIMESTMP=(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.MED_BEN_PLN C WHERE C.ACCT_NUM ='1408029' and
C.BEN_OPT_CD=A.BEN_OPT_CD and C.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD and C.BEN_TY=A.BEN_TY)) ORDER BY 1 ASC, 4 ASC

SELECT DISTINCT A.BEN_OPT_CD, A.IN_OUT_NTWRK_CD, A.BEN_TY, B.BEN_TY_DESC,
    A.BEN_PLAN_EFF_DT, A.BEN_PLAN_CAN_DT
FROM GA1A.MED_BEN_PLN A LEFT OUTER JOIN GA1A.BEN_TY B ON B.BEN_TY = A.BEN_TY
WHERE (A.LAST_TIMESTMP=(SELECT max(C.LAST_TIMESTMP) FROM GA1A.MED_BEN_PLN C
WHERE C.ACCT_NUM ='3327934' and
C.BEN_OPT_CD=A.BEN_OPT_CD AND C.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD
AND C.BEN_TY=A.BEN_TY)) ORDER BY 1 ASC, 4 ASC

2.1 Alliance_Party
SELECT DISTINCT B.NTWRK_ID, B.PARTY_ID, B.ALLNC_PARTY_EFF_DT,
    B.ALLNC_PARTY_CAN_DT, B.ALLNC_ROLE_CD
FROM GA1A.ACCT_ALLNC_PARTY B
WHERE (B.LAST_TIMESTMP = (SELECT MAX(A.LAST_TIMESTMP) FROM GA1A.ACCT_ALLNC_PARTY A WHERE A.ACCT_NUM ='1308007'
AND B.NTWRK_ID=A.NTWRK_ID AND B.PARTY_ID=A.PARTY_ID AND B.ALLNC_ROLE_CD=A.ALLNC_ROLE_CD)) ORDER BY 1 ASC

2.Account_Tab
SELECT DISTINCT A.ACCT_NM, A.ACCT_EFF_DT, A.ACCT_CAN_DT, B.FUND_ADMIN_SYS_DSC,
    A.SETLMT_DT, C.MRKT_SEG_DESC, A.ERISA_IND, A.SITUS_STE_CD,
    A.ESNTL_HLTH_BEN_STE_CD, A.FCO_ID, D.CALL_CTR_NM,
    A.CONTRCPTV_CVRG_ACCT_NUM
FROM GA1A.ACCT A LEFT OUTER JOIN GA1A.FUND_ADMIN_SYS_CD B ON B.
    FUND_ADMIN_SYS_CD = A.FUND_ADMIN_SYS_CD INNER JOIN GA1A.MRKT_SEG C ON C.
    MRKT_SEG_CD = A.MRKT_SEG_CD LEFT OUTER JOIN GA1A.CALL_CTR D ON D.
    CALL_CTR_ID = A.CALL_CTR_ID
WHERE (A.LAST_TIMESTMP = (SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.ACCT E WHERE E.ACCT_NUM ='1405036')) ORDER BY 5 ASC

Table

1) GA1A.FUND_ADMIN_SYS_CD

FUND_ADMIN_SYS_CD  FUND_ADMIN_SYS_DSC       FUND_ADMIN_EFF_DT
CHAR(3)            CHAR(25)                           DATE
OTH                Other                      2001-01-01
RED                Redwood                    2008-01-01


2) GA1A.MRKT_SEG

MRKT_SEG_CD  MRKT_SEG_DESC
CHAR(3)      CHAR(20)
1            20,000+
2            10,000 - 19,999
3            500 - 9,999
4            51 - 499
5            1 - 50

3) GA1A.CALL_CTR

CALL_CTR_ID  CALL_CTR_NM
CHAR(3)      CHAR(25)
BRB          Bourbonnais
BRI          Bristol, CT
CLT          Charlotte
COL          Columbus
LAB          Innovation Lab
PCG          Chattanooga Hamilton Vill
PHX          Phoenix
RCG          Chattanooga Eastgate
RX           RX Scranton
RXM          Medicare Call Center
SAR          SAR-Care Allies
SCR          Scranton
SJN          San Juan, Puerto Rico
SRM          Sherman
TAM          Tampa
VIS          Visalia
VND          Vendor
PIT          PITTSBURGH

3.Branch_Tab
SELECT DISTINCT A.BRNCH_CD, A.BRNCH_NM, A.BRNCH_EFF_DT, A.BRNCH_CAN_DT,
    B.CRNCY_DESC, A.COBRA_ONLY_IND
FROM GA1A.BRANCH A LEFT OUTER JOIN GA1A.CRNCY B ON B.CRNCY_CD = A.CRNCY_CD
WHERE (A.LAST_TIMESTMP=(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.BRANCH C WHERE C.ACCT_NUM = '1011129' and C.BRNCH_CD=A.BRNCH_CD))

Table

GA1A.CRNCY

CRNCY_CD  CRNCY_DESC
CHAR(1)   CHAR(40)
0         US Paid - US Currency
1         Canadian Paid - Canadian Currency

4.1.1 COB
SELECT DISTINCT A.BEN_OPT_CD, A.BEN_OPT_VARTN_E_DT, A.BEN_OPT_VARTN_C_DT,
    B.COB_TY_DESC, C.MEDCR_COORDN_DESC
FROM GA1A.BEN_OPT_VARTN A INNER JOIN GA1A.COB_TY B ON B.COB_TY = A.COB_TY Left Outer Join GA1A.MEDCR_COORDN_TY C
ON C.MEDCR_COORDN_TY = A.MEDCR_COORDN_TY
WHERE (A.LAST_TIMESTMP=(SELECT max(D.LAST_TIMESTMP)
FROM GA1A.BEN_OPT_VARTN D where D.ACCT_NUM ='4700125' and D.BEN_OPT_CD=A.BEN_OPT_CD AND D.COB_TY=A.COB_TY
AND D.MEDCR_COORDN_TY=A.MEDCR_COORDN_TY)) ORDER BY 1 ASC

4.10 Stoploss_Benopt
SELECT DISTINCT A.BEN_OPT_CD, A.STPLS_SEQ_NUM, A.STPLS_TY, A.STPLS_BNP_EFF_DT,
    A.STPLS_BNP_CAN_DT
FROM GA1A.STPLS_BNOP A
WHERE (A.LAST_TIMESTMP=(SELECT MAX(B.LAST_TIMESTMP) FROM GA1A.STPLS_BNOP B WHERE B.ACCT_NUM = '3071215' and
B.BEN_OPT_CD=A.BEN_OPT_CD and B.STPLS_SEQ_NUM=A.STPLS_SEQ_NUM AND B.STPLS_TY=A.STPLS_TY)) ORDER BY 1 ASC, 2 ASC

4.11 Stop_Loss_coverage
SELECT DISTINCT A.STPLS_TY, A.STPLS_SEQ_NUM, A.STPLS_EFF_DT, A.STPLS_CAN_DT,
    A.CLM_SVC_FROM_DT, A.CLM_SVC_TO_DT, A.CLM_PD_FROM_DT, A.CLM_PD_TO_DT, A.STPLS_AMT,
    A.MAX_STPLS_LIAB_AMT, A.UNLM_STPLSLIAB_IND
FROM GA1A.STPLS_COV A
WHERE (A.LAST_TIMESTMP=(SELECT MAX(B.LAST_TIMESTMP) FROM GA1A.STPLS_COV B WHERE B.ACCT_NUM = '3071215'
and B.STPLS_TY=A.STPLS_TY and B.STPLS_SEQ_NUM=A.STPLS_SEQ_NUM)) ORDER BY 1 ASC, 2 ASC

4.1Benefit_Option_Additional_tab
SELECT DISTINCT A.BEN_OPT_CD, A.UND_ORG_CD, A.FCO_ID, C.CALL_CTR_NM,
    B.PEDI_CVRG_LVL_DESC, D.EXCHG_QUALFD_STAT_DESC, E.EXCHG_METALIC_LVL_DESC,
    F.EXCHG_COST_SHARE_RED_DESC, A.ALLNC_PAYMT_TY
FROM GA1A.BENEFIT_OPTION A LEFT OUTER JOIN GA1A.CALL_CTR C ON C.CALL_CTR_ID = A
    .CALL_CTR_ID LEFT OUTER JOIN GA1A.PEDI_CVRG_LVL_CD B ON B.PEDI_CVRG_LVL_CD
    = A.PEDI_CVRG_LVL_CD LEFT OUTER JOIN GA1A.EXCHG_QUALFD_STAT_CD D ON D.
    EXCHG_QUALFD_STAT_CD = A.EXCHG_QUALFD_STAT_CD LEFT OUTER JOIN
    GA1A.EXCHG_METALIC_LVL_CD E ON E.EXCHG_METALIC_LVL_CD = A.EXCHG_METALIC_LVL_CD LEFT OUTER JOIN
    GA1A.EXCHG_COST_SHARE_RED_CD F ON F.
    EXCHG_COST_SHARE_RED_CD = A.EXCHG_COST_SHARE_RED_CD
WHERE (A.LAST_TIMESTMP=(SELECT max(G.LAST_TIMESTMP) FROM GA1A.BENEFIT_OPTION G WHERE G.ACCT_NUM ='4700125' and
G.BEN_OPT_CD=A.BEN_OPT_CD)) ORDER BY 1 ASC

SELECT DISTINCT A.BEN_OPT_CD, A.UND_ORG_CD, E.COB_TY_DESC, D.MEDCR_COORDN_DESC,
    A.PCO_ID, C.CALL_CTR_NM, A.PEDI_CVRG_LVL_CD, A.EXCHG_QUALFD_STAT_CD,
    A.EXCHG_COST_SHARE_RED_CD, A.EXCHG_METALIC_LVL_CD, A.ALLNC_PAYMT_TY
FROM GA1A.BENEFIT_OPTION A INNER JOIN GA1A.BEN_OPT_VARTN B ON B.ACCT_NUM = A.
    ACCT_NUM AND B.BEN_OPT_CD = A.BEN_OPT_CD LEFT OUTER JOIN GA1A.CALL_CTR C
    ON C.CALL_CTR_ID = A.CALL_CTR_ID LEFT OUTER JOIN GA1A.MEDCR_COORDN_TY D ON
    D.MEDCR_COORDN_TY = B.MEDCR_COORDN_TY LEFT OUTER JOIN GA1A.COB_TY E ON E.
    COB_TY = B.COB_TY
WHERE (A.ACCT_NUM = '1308007')
ORDER BY 1 ASC

Tables

1) GA1A.UND_ORG

UND_ORG_CD  UND_ORG_NM
CHAR(3)     CHAR(30)
CD          CDH
CH          CHMO
MM          Middle Market
NA          National Account
OH          Cigna Onsite Health

2) GA1A.COB_TY

COB_TY    COB_TY_DESC
CHAR(4)   CHAR(40)
NDP       Non-Dupe
SCOB      COB Standard with Benefit Credit
SMOB      MOB

3) GA1A.MEDCR_COORDN_TY

MEDCR_COORDN_TY  MEDCR_COORDN_DESC
CHAR(1)          CHAR(60)
***************************** TOP OF DATA
B                Medicare Supplement
0                COB with Benefit Credit
1                Maintenance of Benefits
2                Super 65 Pooled
3                Super 65 Non-pooled
4                Non-Duplication

4) GA1A.PEDI_CVRG_LVL_CD

PEDI_CVRG_LVL_CD  PEDI_CVRG_LVL_DESC
CHAR(1)           CHAR(20)
PRIMARY-----------

5) GA1A.EXCHG_QUALFD_STAT_CD

EXCHG_QUALFD_STAT_CD  EXCHG_QUALFD_STAT_DESC
CHAR(2)               CHAR(30)
QD                    Qualified
QY                    Qualifying
OI                    Other Individual

6) GA1A.EXCHG_COST_SHARE_RED_CD

EXCHG_COST_SHARE_RED_CD  EXCHG_COST_SHARE_RED_DESC
CHAR(2)                  CHAR(40)
BP                       Base Plan
C2                       CSR 2 Plan
C3                       CSR 3 Plan
C4                       CSR 4 Plan
A1                       NA/AN CSR 1 Plan
A2                       NA/AN CSR 2 Plan

7) GA1A.EXCHG_METALIC_LVL_CD

EXCHG_METALIC_LVL_CD  EXCHG_METALIC_LVL_DESC
CHAR(1)               CHAR(30)
PRIMARY------------------------------------
P                Platinum
G                Gold
B                Bronze
S                Silver

4.2.1 Benefit_Option_Carved_out
SELECT DISTINCT A.BEN_OPT_CD, A.CRVDOUT_BEN_EFF_DT, A.CRVDOUT_BEN_CAN_DT,
    B.OPT_BEN_PLN_DESC, A.VENDR_NM, A.VENDR_SHRT_NM, A.UMB_GRP_ID
FROM GA1A.CRVDOUT_BEN_PLN A INNER JOIN GA1A.OPT_BEN_PLN_TY B ON B.
    OPT_BEN_PLN_TY = A.OPT_BEN_PLN_TY
WHERE (A.LAST_TIMESTMP =(SELECT MAX(C.LAST_TIMESTMP) FROM GA1A.CRVDOUT_BEN_PLN C WHERE C.ACCT_NUM ='1011129' and
C.BEN_OPT_CD=A.BEN_OPT_CD
AND C.OPT_BEN_PLN_TY=A.OPT_BEN_PLN_TY AND C.VENDR_NM=A.VENDR_NM)) ORDER BY 1 ASC
4.2Benefit_Option_CBH_Tab
SELECT DISTINCT A.BEN_OPT_CD, B.BHRVL_BEN_DESC, A.BHRVL_BEN_EFF_DT,
    A.BHRVL_BEN_CAN_DT
FROM GA1A.BHRVL_BEN_PLN A LEFT OUTER JOIN GA1A.BHRVL_BEN_CD B ON B.BHRVL_BEN_CD
    = A.BHRVL_BEN_CD
WHERE (A.LAST_TIMESTMP =(SELECT max(C.LAST_TIMESTMP) FROM GA1A.BHRVL_BEN_PLN C WHERE C.ACCT_NUM ='1011129' and
C.BEN_OPT_CD=A.BEN_OPT_CD
AND C.BHRVL_BEN_CD=A.BHRVL_BEN_CD)) ORDER BY 1 ASC


Tables

1) GA1A.BHRVL_BEN_CD

BHRVL_BEN_CD  BHRVL_BEN_DESC
CHAR(4)       CHAR(50)
----------   ----------------------------------------
WCAP         CBH Carve-In - In & Outpatient Mgmt. CAP
WFEE         CBH Carve-In - In & Outpatient Mgmt. FFS
WOFE         CBH Carve-In - Inpatient Mgmt. Only FFS
IBHS         Carved-out to CBH (IPHT only)

4.3 Benefit_Option_MMM_tab
SELECT DISTINCT A.BEN_OPT_CD, B.MMM_BEN_PLN_DESC, A.MMM_BEN_PLN_EFF_DT, A.MMM_BEN_PLN_CAN_DT
FROM GA1A.MMM_BEN_PLN A LEFT OUTER JOIN GA1A.MMM_BEN_PLN_CD B ON B.MMM_BEN_PLN_CD = A.MMM_BEN_PLN_CD
WHERE (A.LAST_TIMESTMP=(SELECT max(C.LAST_TIMESTMP) FROM GA1A.MMM_BEN_PLN C WHERE C.ACCT_NUM ='1011129' and C.BEN_OPT_CD=A.BEN_OPT_CD AND C.MMM_BEN_PLN_CD=A.MMM_BEN_PLN_CD)) ORDER BY 1 ASC

Tables

1) GA1A.MMM_BEN_PLN_CD

MMM_BEN_PLN_CD  MMM_BEN_PLN_DESC
CHAR(4)         CHAR(25)
--------------  -------------------------
N/A             Not Covered
PHS             PHS
PHS+            PHS+

4.41 Shared_benefit details
SELECT DISTINCT A.BEN_OPT_CD, A.IN_OUT_NTWRK_CD, C.MOD_OPT_BEN_PLAN_DESC,
    B.ACCUM_LVL_NM, D.ACCUM_PROVSN_DESC, E.ACCUM_CVRG_DESC, A.BOV_ACCUM_EFF_DT
    , A.BOV_ACCUM_CAN_DT
FROM GA1A.BEN_VARTN_ACCUM A INNER JOIN GA1A.ACCUM_LVL_CD B ON B.ACCUM_LVL_CD =
    A.ACCUM_LVL_CD INNER JOIN GA1A.MOD_OPT_BEN_PLN C ON C.MOD_OPT_BEN_PLN_TY =
    A.MOD_OPT_BEN_PLN_TY INNER JOIN GA1A.ACCUM_PROVSN D ON D.ACCUM_PROVSN_TY =
    A.ACCUM_PROVSN_TY INNER JOIN GA1A.ACCUM_CVRG_TY E ON E.ACCUM_CVRG_TY = A.
    ACCUM_CVRG_TY
WHERE (A.LAST_TIMESTMP=(SELECT max(F.LAST_TIMESTMP) FROM GA1A.BEN_VARTN_ACCUM F WHERE F.ACCT_NUM ='1408008' and
F.BEN_OPT_CD=A.BEN_OPT_CD AND F.ACCUM_LVL_CD =A.ACCUM_LVL_CD AND F.MOD_OPT_BEN_PLN_TY =A.MOD_OPT_BEN_PLN_TY AND
F.ACCUM_PROVSN_TY =A.ACCUM_PROVSN_TY
AND F.ACCUM_CVRG_TY =A.ACCUM_CVRG_TY AND F.IN_OUT_NTWRK_CD=A.IN_OUT_NTWRK_CD)) ORDER BY 1 ASC

4.4Benefit_Option_Plan_Relationship_Tab
SELECT DISTINCT A.BEN_OPT_CD, B.RELTN_TY_DESC, A.XREF_BEN_OPT_CD,
    A.BO_XREF_RELTN_E_DT, A.BO_XREF_RELTN_C_DT, C.PLAN_RELTN_STAT_DESC,
    A.SHARD_ACCUM_CD
FROM GA1A.BEN_OPT_XREF_RELTN A LEFT OUTER JOIN GA1A.RELTN_TY B ON B.RELTN_TY =
    A.RELTN_TY LEFT OUTER JOIN GA1A.PLAN_RELTN_STAT_CD C ON C.
    PLAN_RELTN_STAT_CD = A.PLAN_RELTN_STAT_CD
WHERE (A.LAST_TIMESTMP =(SELECT MAX(D.LAST_TIMESTMP) FROM GA1A.BEN_OPT_XREF_RELTN D WHERE D.ACCT_NUM ="1402061"
and D.BEN_OPT_CD=A.BEN_OPT_CD
ORDER BY 1 ASC

RELTN_TY   RELTN_TY_DESC                             DSPLY_SEQ_NUM
CHAR(2)    CHAR(40)                                       SMALLINT
--------+----------------------------------------+--------------
DN         Dental Benopt (Pediatric & Standalone)                5
ER         Medicare - Employer PDP                               2
HF         Healthy Futures - Dormant                             1
MH         MHSA                                                  8
PD         Pharmacy                                              7
RX         Standalone Pharmacy - PDP                             3
SC         State Continuation Originating Benopt                 4
VS         Vision Benopt (Pediatric & Standalone)                6

GA1A.PLAN_RELTN_STAT_CD

PLAN_RELTN_STAT_CD  PLAN_RELTN_STAT_DESC
CHAR(1)             CHAR(10)
PRIMARY----------------------------
B                   Bundled
E                   Embedded

4.5Benefit_Option_Plan_Provision_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.MED_PLN_OPT_CD, B.MED_PLN_DESC
FROM GA1A.BENEFIT_OPTION A INNER JOIN GA1A.MED_PLN_OPT B ON B.MED_PLN_OPT_CD =
    A.MED_PLN_OPT_CD
WHERE (A.LAST_TIMESTMP=(SELECT max(C.LAST_TIMESTMP) FROM GA1A.BENEFIT_OPTION C where C.ACCT_NUM ='1011129'
and C.BEN_OPT_CD=A.BEN_OPT_CD)) ORDER BY 1 ASC

Tables

1) GA1A.MED_PLN_OPT

MED_PLN_OPT_CD  MED_PLN_DESC
CHAR(5)         CHAR(70)
BASE            Base
BASMM           Base/Major Medical
ECO             EPO Coinsurance
ECP             EPO Copay
H               HMO - High - 10/20/100
HMOCO           HMO Open Access Hospital/Physician Copay/Coinsurance
HMOCP           HMO Copay
HMOH            HMO Hospital Only Coinsurance
HMOHP           HMO Hospital/Physician Copay/Coinsurance
HMOOO           HMO Open Access Hospital Only Coinsurance
HMOOP           HMO Open Access Copay
IND             Indemnity Comprehensive
L               HMO - Low - 20/30/500
LL              HMO - Low/Low - 20/40/1000
L1              Plan L1
L2              Plan L2
L3              Plan L3
L4              Plan L4
L5              Plan L5
M               HMO - Medium - 15/25/250
MERP            Merp
MM              Major Medical
NCO             Network Hospital Only Coinsurance
NCP             Network Copay
NHPCO           Network Hospital/Physician Coinsurance
NHPCP           Network Hospital/Physician Copay/Coinsurance
NHPOS           New Hampshire POS - 100
NOCO            Network Open Access Hospital Only Coinsurance
NOCP            Network Open Access Copay
NOHCO           Network Open Access Hospital/Physician Coinsurance
NOHPC           Network POS Open Access Hospital/Physician Coinsurance
NOHPP           Network Open Access Hospital/Physician Copay/Coinsurance
NPCO            Network POS Hospital Only Coinsurance
NPCP            Network POS Copay
NPHPC           Network POS Hospital/Physician Coinsurance
NPHPP           Network POS Hospital/Physician Copay/Coinsurance
NPOCO           Network POS Open Access Hospital Only Coinsurance
NPOCP           Network POS Open Access Copay
NPOHP           Network POS Open Access Hospital/Physician Copay/Coin
OAPCO           Open Access Plus Coinsurance
OAPCP           Open Access Plus Copay
PH              POS - High
PL              POS - Low
PLL             POS - Low/Low
PM              POS - Medium
POSCP           POS Copay
LCLCO           LocalPlus Coinsurance
LCLCP           LocalPlus Copay
POSH            POS Hospital Only Coinsurance
POSHP           POS Hospital/Physician Copay/Coinsurance
POSOC           POS Open Access Copay
POSOH           POS Open Access Hospital Only Coinsurance
POSOP           POS Open Access Hospital/Physician Copay/Coinsurance
PPOCO           PPO Coinsurance
PPOCP           PPO Copay
PPOPO           PPO Plus Coinsurance
PPOPP           PPO Plus Copay
PRECO           Puerto Rico EPO Coinsurance
PRECP           Puerto Rico EPO Copay
PRPCO           Puerto Rico PPO Coinsurance
PRPCP           Puerto Rico PPO Copay
PRPPO           Puerto Rico PPO Plus Coinsurance
PRPPP           Puerto Rico PPO Plus Copay
P50H            POS - Under 50 High
P50L            POS - Under 50 Low
P50LL           POS - Under 50 Low/Low
P50M            POS - Under 50 Medium
SHHPC           Select HMO Hospital/Physician Copay/Coinsurance
SHMOC           Select HMO Open Access Copay
SHMOH           Select HMO Hospital Only Coinsurance
SHMOO           Select HMO Open Access Hospital Only Coinsurance
SHMOP           Select HMO Copay
SHOHP           Select HMO Open Access Hospital/Physician Copay/Coins
SUPMM           Super Major Medical
WRAP            Wrap Plan
1000            Full Network Plan 1000-NH
20              Plan 20
30              Plan 30
40              Plan 40
50              Plan 50
50H             HMO - Under 50 High
50L             HMO - Under 50 Low
50LL            HMO - Under 50 Low/Low
50M             HMO - Under 50 Medium

4.6Benefit_Option_CCF_tab
Except HCR and DCR

SELECT DISTINCT A.BEN_OPT_CD, A.CCF_PKG_CD, C.CCF_PKG_TY, A.CCF_BEN_OPT_EFF_DT,
    A.CCF_BEN_OPT_CAN_DT, D.HRA_DESC, B.HRA_CD, B.HRA_NM
FROM GA1A.CCF_BEN_OPT A LEFT OUTER JOIN GA1A.CCF_HRA B ON B.ACCT_NUM = A.
    ACCT_NUM AND B.CCF_PKG_CD = A.CCF_PKG_CD LEFT OUTER JOIN GA1A.CCF_PKG C ON
    C.ACCT_NUM = A.ACCT_NUM AND C.CCF_PKG_CD = A.CCF_PKG_CD LEFT OUTER JOIN
    GA1A.HRA_TY D ON D.HRA_TY = B.HRA_TY
WHERE (A.LAST_TIMESTMP =(SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.CCF_BEN_OPT E WHERE E.ACCT_NUM ='1208004'
and E.BEN_OPT_CD=A.BEN_OPT_CD AND E.CCF_PKG_CD=A.CCF_PKG_CD)) ORDER BY 1 ASC

Tables

1) GA1A.HRA_TY

HRA_TY  HRA_DESC
CHAR(6) CHAR(60)
------+---10----+---20----+---30----+---40----+---50
DN      Dental
GM      General Medical
HRAHA   Healthy Awards Account
HRAHF   Healthy Future Account
HRALHF  Limited Purpose Healthy Future Account
HRALP   Limited Purpose Health Reimbursement Arrangement
HRALPA  Limited Purpose Healthy Awards Account
HRASPD  Suspended Health Reimbursement Arrangement
PV      Preventive
RX      Pharmacy

4.7 HCR_DCR_details_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.BEN_OPT_NM, A.BEN_OPT_EFF_DT, A.BEN_OPT_CAN_DT,
    C.CONTRBN_SRC_DESC, A.EMP_MAX_CTRB_AMT, A.EMPR_MAX_CTRB_AMT,
    A.OVRL_MAX_CTRB_AMT, B.EDR_FILE_DESC
FROM GA1A.BENEFIT_OPTION A LEFT OUTER JOIN GA1A.CONTRBN_SRC C ON C.
    CONTRBN_SRC_CD = A.CONTRBN_SRC_CD LEFT OUTER JOIN GA1A.EDR_FILE B ON B.
    EDR_FILE_CD = A.EDR_FILE_CD
WHERE (A.LAST_TIMESTMP =(SELECT max(D.LAST_TIMESTMP) FROM GA1A.BENEFIT_OPTION D WHERE D.ACCT_NUM ='8110017' and
D.BEN_OPT_CD=A.BEN_OPT_CD)) AND (A.PRODT_TY IN ('HCR','DCR')) ORDER BY 1 DESC

4.8 ACF_Override
SELECT DISTINCT A.BEN_OPT_CD, A.CCF_PKG_CD, A.REIMB_CATEG_CD, A.CLM_FWD_EFF_DT,
    A.CLM_FWD_CAN_DT, A.CLM_FWD_APPLY_IND, A.EMP_OVRDE_IND
FROM GA1A.BEN_OPT_CLM_FWD A
WHERE (A.LAST_TIMESTMP =(select max(b.LAST_TIMESTMP) from GA1A.BEN_OPT_CLM_FWD B Where B.ACCT_NUM ='8110017' and
B.BEN_OPT_CD=A.BEN_OPT_CD AND B.CCF_PKG_CD=A.CCF_PKG_CD) ) ORDER BY 1 ASC


doubt is thr need to confirm

4.9 Debit_Card
Select DISTINCT a.ben_opt_cd,a.FINANC_CARD_EFF_DT,a.FINANC_CARD_CAN_DT,a.ccf_pkg_cd from GA1A.FINANC_CARD a where
a.LAST_TIMESTMP
=(select max(b.LAST_TIMESTMP) from GA1A.FINANC_CARD b where b.ACCT_NUM ='1205056' and B.BEN_OPT_CD=A.BEN_OPT_CD AND
A.CCF_PKG_CD=B.CCF_PKG_CD ) ORDER BY 1 ASC

4.9.1 Debit_card_details
SELECT DISTINCT B.BEN_OPT_CD, B.CCF_PKG_CD, B.REIMB_CATEG_CD,
    B.FINANC_CARD_REIMB_EFF_DT, B.FINANC_CARD_REIMB_CAN_DT
FROM GA1A.FINANC_CARD_DTL B
WHERE (B.LAST_TIMESTMP=(SELECT MAX(A.LAST_TIMESTMP) FROM GA1A.FINANC_CARD_DTL A WHERE A.ACCT_NUM='1205056'
and A.BEN_OPT_CD=B.BEN_OPT_CD AND A.CCF_PKG_CD = B.CCF_PKG_CD AND A.REIMB_CATEG_CD=B.REIMB_CATEG_CD)) ORDER BY 1 ASC

4.Benefit_Option_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.PRODT_TY, A.BEN_OPT_EFF_DT, A.BEN_OPT_CAN_DT,
    B.FUND_ARNGMT_DESC, C.RTNG_TY_DESC, A.BEN_OPT_NM
FROM GA1A.BENEFIT_OPTION A LEFT OUTER JOIN GA1A.FUND_ARNGMT_TY B ON B.
    FUND_ARNGMT_TY = A.FUND_ARNGMT_TY LEFT OUTER JOIN GA1A.RTNG_TY C ON C.
    RTNG_TY = A.RTNG_TY
WHERE (A.LAST_TIMESTMP =(SELECT max(D.LAST_TIMESTMP) FROM GA1A.BENEFIT_OPTION D WHERE D.ACCT_NUM = '1405036' and
D.BEN_OPT_CD=A.BEN_OPT_CD)) ORDER BY 1 ASC

Tables

1) GA1A.FUND_ARNGMT_TY

FUND_ARNGMT_TY  FUND_ARNGMT_DESC
CHAR(1)         CHAR(40)
-------+---------10---------+---------20---------+---------30---------+---
0               Minimum Premium
1               Traditional (Incl Fully Insured)
2               ASO
8               Reserveless Minimum Premium

2) GA1A.RTNG_TY

M        Pooled
P        Fully Insured/Non-par (Prospective)
R        Retrospectively Rated - ER or ASO (par)
X        Life High Amount Pooling - Retrospective
Y        Life High Amount Pooling - Prospective

5.1. Situs_EHB_Rsdn_States_tab
SELECT DISTINCT A.BEN_OPT_CD, A.SITUS_STE_CD, A.ESNTL_HLTH_BEN_STE_CD,
    A.RESDNC_PREM_STE_CD
FROM GA1A.BEN_OPT_VARTN A
WHERE (A.LAST_TIMESTMP =(SELECT max(B.LAST_TIMESTMP) FROM GA1A.BEN_OPT_VARTN B WHERE B.ACCT_NUM ='1011129' and
    B.BEN_OPT_CD=A.BEN_OPT_CD))
    AND NOT (A.SITUS_STE_CD IS NULL)
    AND NOT (A.ESNTL_HLTH_BEN_STE_CD IS NULL)
    AND NOT (A.RESDNC_PREM_STE_CD IS NULL)
ORDER BY 1 ASC

5. Resident_states
SELECT DISTINCT A.BEN_OPT_CD, A.STE_CD, A.BNOP_RSDNC_EFF_DT,
    A.BNOP_RSDNC_CAN_DT
FROM GA1A.BEN_OPT_RSDNC_STE A
WHERE (A.LAST_TIMESTMP=(SELECT max(b.LAST_TIMESTMP) FROM GA1A.BEN_OPT_RSDNC_STE B WHERE B.ACCT_NUM ='1011129' and
    A.BEN_OPT_CD=B.BEN_OPT_CD)) ORDER BY 1 ASC

6. Pairing_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.BRNCH_CD, A.BR_BEN_OPT_EFF_DT,
    A.BR_BEN_OPT_CAN_DT, A.CLM_BRNCH_IND, A.BLLG_BRNCH_IND
FROM GA1A.BRNCH_BEN_OPT A
WHERE (A.LAST_TIMESTMP=(SELECT max(B.LAST_TIMESTMP) FROM GA1A.BRNCH_BEN_OPT B WHERE B.ACCT_NUM ='1011129' and
    A.BEN_OPT_CD=B.BEN_OPT_CD)) ORDER BY 1 ASC

7.BO-Net_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.NTWRK_ID, A.BEN_OPT_NT_EFF_DT,
  A.BEN_OPT_NT_CAN_DT, A.BILL_BASE_NT_IND
FROM GA1A.BEN_OPT_NTWRK A
WHERE (A.LAST_TIMESTMP=(SELECT max(B.LAST_TIMESTMP) FROM GA1A.BEN_OPT_NTWRK B WHERE B.ACCT_NUM = '1011129'
and B.BEN_OPT_CD=A.BEN_OPT_CD AND B.NTWRK_ID=A.NTWRK_ID)) ORDER BY 1 ASC

8.Triples_Tab
SELECT DISTINCT A.BEN_OPT_CD, A.BRNCH_CD, A.NTWRK_ID, A.BR_BNOP_NT_EFF_DT,
  A.BR_BNOP_NT_CAN_DT
FROM GA1A.BRNCH_BEN_OPT_NT A
WHERE (A.LAST_TIMESTMP=(SELECT max(b.LAST_TIMESTMP) FROM GA1A.BRNCH_BEN_OPT_NT B WHERE B.ACCT_NUM = '1011129' and
A.BEN_OPT_CD=B.BEN_OPT_CD AND A.BRNCH_CD=B.BRNCH_CD AND A.NTWRK_ID=B.NTWRK_ID)) ORDER BY 1 ASC, 2 ASC, 3 ASC

9.1 FJA plan_id
SELECT DISTINCT B.BEN_OPT_CD, B.STE_CD, A.MOD_OPT_BEN_PLAN_DESC, B.FJA_PLAN_ID,
  B.ACTV_IND
FROM GA1A.EPRO_FJA_XREF B INNER JOIN GA1A.MOD_OPT_BEN_PLN A ON A.
  MOD_OPT_BEN_PLN_TY = B.MOD_OPT_BEN_PLN_TY
WHERE (B.ACCT_NUM = '3330723')
  AND (B.ACTV_IND = 'Y')
ORDER BY 1 ASC, 2 ASC

9.Pharmacy
SELECT DISTINCT A.BEN_OPT_CD, C.RX_PLN_DESGN_DESC, B.RX_PLN_TY_DESC,
  A.RX_BEN_EFF_DT, A.RX_BEN_CAN_DT, D.PRSCRPTN_DRUG_LIST_DESC
FROM GA1A.RX_BEN_PLN A LEFT OUTER JOIN GA1A.RX_PLN_TY B ON B.RX_PLN_TY = A.
  RX_PLN_TY LEFT OUTER JOIN GA1A.RX_PLN_DESGN_TY C ON C.RX_PLN_DESGN_TY = A.
  RX_PLN_DESGN_TY LEFT OUTER JOIN GA1A.PRSCRPTN_DRUG_LIST_CD D ON D.
  PRSCRPTN_DRUG_LIST_CD = A.PRSCRPTN_DRUG_LIST_CD
WHERE (A.LAST_TIMESTMP =(SELECT MAX(E.LAST_TIMESTMP) FROM GA1A.RX_BEN_PLN E WHERE E.ACCT_NUM = '1011129' and
E.BEN_OPT_CD=A.BEN_OPT_CD AND E.RX_PLN_TY=A.RX_PLN_TY AND E.RX_PLN_DESGN_TY=A.RX_PLN_DESGN_TY AND E.PRSCRPTN_DRUG_LIST_CD=A.PRSCRPTN_DRUG_LIST_CD))
ORDER BY 1 ASC

Tables

1) GA1A.RX_PLN_TY

RX_PLN_TY  RX_PLN_TY_DESC                       FRMLRY_TY
CHAR(1)    CHAR(50)                             CHAR(6)
TOP OF DATA
A          Greater of No Mandatory Generic      2 Tier
B          Greater of No Mandatory Generic      3 Tier
C          CoPay Generic Push                   4 Tier
D          Coinsurance No Mandatory Generic     4 Tier
E          CoPay/Coins No Mandatory Generic     2 Tier
F          CoPay/Coins No Mandatory Generic     3 Tier
G          CoPay/Coins No Mandatory Generic     4 Tier
1          CoPay Mandatory Generic              1 Tier
2          Coinsurance No Mandatory Generic     1 Tier
3          CoPay Mandatory Generic              2 Tier
4          Coinsurance No Mandatory Generic     2 Tier
5          CoPay DAW                            2 Tier
6          CoPay Generic Push                   3 Tier
7          Coinsurance No Mandatory Generic     3 Tier
8          Copay Generic Push California        3 Tier
9          Greater of No Mandatory Generic      1 Tier
H          CoPay/Coins Mandatory Generic        5 Tier
I          CoPay/Coins DAW                      5 Tier
J          CoPay/Coins No Mandatory Generic     5 Tier
K          CoPay Mandatory Generic              5 Tier
L          CoPay DAW                            5 Tier
M          CoPay No Mandatory Generic           5 Tier
N          Coinsurance Mandatory Generic        5 Tier
O          Coinsurance DAW/Customer Requests Brand  5 Tier
P          Coinsurance No Mandatory Generic     5 Tier
Q          CoPay DAW/Customer Requests Brand    3 Tier
R          CoPay Mandatory Generic              3 Tier
S          Coinsurance DAW/Customer Requests Brand  3 Tier
T          Coinsurance Mandatory Generic        3 Tier
U          CoPay/Coins DAW/Customer Requests Brand  3 Tier
V          CoPay/Coins Mandatory Generic        3 Tier
W          CoPay DAW/Customer Requests Brand    4 Tier
X          CoPay Mandatory Generic              4 Tier
Y          Coinsurance DAW/Customer Requests Brand  4 Tier
Z          Coinsurance Mandatory Generic        4 Tier
a          CoPay/Coins DAW/Customer Requests Brand  4 Tier
b          CoPay/Coins Mandatory Generic        4 Tier

2) GA1A.RX_PLN_DESGN_TY

RX_PLN_DESGN_TY  RX_PLN_DESGN_DESC
CHAR(3)          CHAR(30)
---------------- ------------------------------
LGT              CIGNA Pharmacy
LST              Least Managed
MPP              Medicare Pharmacy Plan
TGT              CIGNA Pharmacy Plus

3) GA1A.PRSCRPTN_DRUG_LIST_CD

PRSCRPTN_DRUG_LIST_CD  PRSCRPTN_DRUG_LIST_DESC
CHAR(1)               CHAR(50)
--------------------- --------------------------------------------------
V                     CIGNA Value
0                     Standard
C                     Cigna RX Essentials 4th tier
U                     Cigna RX Essentials 5th tier
E                     Cigna RX Plus 5th tier
T                     Cigna RX Premiere 5th tier

A.1.Renewal_details
SELECT DISTINCT B.TRANS_ID, A.ACCT_EFF_DT, B.TRANS_EFF_DT, A.SETLMT_DT,
    C.CHG_RSN_DESC, D.TRANS_TY_DESC, B.TRANS_STAT_CD, B.CMMNT_TXT
FROM GA1A.CASEPROFILE_TRANS B INNER JOIN GA1A.ACCT A ON A.TRANS_ID = B.TRANS_ID
    AND A.CASEPRO_CLIENT_ID = B.CASEPRO_CLIENT_ID LEFT OUTER JOIN
    GA1A.CHG_RSN C ON C.CHG_RSN_CD = B.CHG_RSN_CD INNER JOIN GA1A.TRANS_TY D
    ON D.TRANS_TY = B.TRANS_TY
WHERE (A.ACCT_NUM = '1205056')
    AND (B.TRANS_TY IN ('NB', 'REWC', 'RWOC'))
ORDER BY 1 DESC

A.Transaction_Details
SELECT DISTINCT B.TRANS_ID, B.TRANS_EFF_DT, C.CHG_RSN_DESC, D.TRANS_TY_DESC,
    B.TY_OF_BUS_CD, B.TRANS_STAT_CD, B.CMMNT_TXT, B.RELS_TIMESTMP, B.OPER_NM
FROM GA1A.CASEPROFILE_TRANS B INNER JOIN GA1A.ACCT A ON A.CASEPRO_CLIENT_ID = B
    .CASEPRO_CLIENT_ID LEFT OUTER JOIN GA1A.CHG_RSN C ON C.CHG_RSN_CD = B.
    CHG_RSN_CD INNER JOIN GA1A.TRANS_TY D ON D.TRANS_TY = B.TRANS_TY
WHERE (A.ACCT_NUM = '1011129')
ORDER BY 1 DESC
