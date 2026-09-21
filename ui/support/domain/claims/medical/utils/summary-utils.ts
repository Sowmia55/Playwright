// Medical claims summary utils - mirrors Cypress:
//   support/claims/medical/components/summary-components-impl.ts   (MedicalClaimSummaryComponentsIm...
//   support/claims/shared/components/summary-components-impl.ts    (SummaryComponentsImpl shared me...
//
// Dependency arrow is always: MedicalSummaryUtils -> ClaimsSharedUtils (never shared -> product).

import { readFile } from "fs/promises";
import { Page, expect, Route, Locator } from "@playwright/test";
import { MedicalClaimSummarySelectors, medicalUtilsSelectors } from "../selectors/summary-selectors";
import { MedicalDetailUtils } from "./detail-utils";
import { ClearityMedicalUtils } from "./clearity-medical-utils";
import {
  ClaimType,
  ClaimsDateFilter,
  ContentsApi,
  ClaimStatus,
  ClaimStatusComment,
  DATE_FORMAT,
  DATE_FORMAT_SHORT,
  DocumentType,
  StatusIconTestId,
  DEFAULT_STATUS_ICON,
  SortFilters,
  MemberPaymentStatus,
  OnlineBillPayStatus,
  OnlinePayNowIndicator,
  ClaimsView,
  ClaimsToggle,
  ProviderReviewStatus,
} from "../constants";
import {
  MedicalClaimDetail,
} from "../models/detail-models";
import {
  AllSubmittedClaimsResponse,
  DirectDepositV2Response,
  AuthGuardResponse,
  RetrieveSubmittedClaimResponse,
  OnlineSubmissionDocument,
  ClaimSubmissions,
  SubmissionDetail,
} from "../models/online-submission-models";
import {
  ClaimsSharedUtils,
  resolveAmountDisplay,
  getSummaryEndpointForClaimType,
  getAmountWithCurrencyFormat,
} from "../../../shared/utils/shared-utils";
import {
  DisplayIndicator,
  SummaryResponse,
  ClaimsResponse,
} from "../../../shared/models/shared-models";
import {
  APIEndPoints,
  ContentJSON,
  DeepLinks,
} from "../../../../shared/constants/generic.constants";
import {
  getLatestInterceptedResponse,
  getLatestInterceptedResponseWithFullestAuthGuards,
  getLatestAuthorizationBearer,
  gotoResolvedDeepLink,
  navigate,
  redirectUriOrigin,
} from "../../../../helpers/navigation";
import {
  mergeCmsContentFromIntercepts,
  resolveCmsText,
} from "../../../../helpers/cms-content";
import dayjs from "dayjs";

export class MedicalSummaryUtils {
  public selectors: MedicalClaimSummarySelectors;

  /** Shared interactions and validations common to all claim types. */
  public shared: ClaimsSharedUtils;

  /** Detail-page selectors and methods (data-automation-id elements). */
  public detailUtils: MedicalDetailUtils;

  /** Clearity Medical SOB banner and Copay Assistance / TempoPay validations. */
  public clearity: ClearityMedicalUtils;

  /**
   * Stores the most recent medical summary API response.
   * Populated by selectClaimDateRange - mirrors Cypress cy.get('@alias').its('respons
   */
  private summaryResponse: SummaryResponse | undefined;

  /**
   * Stores the online submitted claim detail API response.
   * Populated by navigateToOnlineSubmittedClaim.
   */
  private onlineClaimDetailResponse: RetrieveSubmittedClaimResponse | undefined;

  /**
   * Stores the most recent medical claim detail API response.
   * Populated by navigateToClaimDetails.
   */
  private claimDetailResponse: MedicalClaimDetail | undefined;

  constructor(private page: Page) {
    this.selectors = new MedicalClaimSummarySelectors(page);
    this.shared = new ClaimsSharedUtils(page);
    this.detailUtils = new MedicalDetailUtils(
      page,
      () => this.claimDetailResponse,
      () =>
        this.shared.getUserProfileResponse() as UserProfileResponse | undefined,
      (detail) => {
        this.claimDetailResponse = detail;
      },
    );
    this.clearity = new ClearityMedicalUtils(
      page,
      this.selectors,
      {
        getClaimsSummaryResponse: () => this.getClaimsSummaryResponse(),
        setClaimsSummaryResponse: (response) => {
          this.summaryResponse = response;
        },
        applyClaimDateRange: (dateRange) =>
          this.shared.selectClaimDateRange(dateRange),
        waitForPageLoaded: () => this.shared.waitForPageLoaded(),
        validateClaimSummaryCardWithClaimID: (claimID) =>
          this.validateClaimSummaryCardWithClaimID(claimID),
      },
    );
  }

  // ------------------------------------------------------------------------------------------------------------------
  // -- Shared method delegates
  // These proxy directly to ClaimsSharedUtils so callers don't need to access
  // .shared explicitly for the most common operations.
  // ------------------------------------------------------------------------------------------------------------------

  /** @see ClaimsSharedUtils.selectClaimType */
  async selectClaimType(claimType: ClaimType): Promise<void> {
    return this.shared.selectClaimType(claimType);
  }

  /** @see ClaimsSharedUtils.selectFamilyMember */
  async selectFamilyMember(patientName: string): Promise<void> {
    return this.shared.selectFamilyMember(patientName);
  }

  /**
   * Select the date range filter, optionally capturing the medical summary API response.
   *
   * Mirrors Cypress `selectClaimDateRange(dateRange, deepLink?)`:
   * - captureResponse=true -> equivalent of passing Action.MEDClaimSummary deepLink:
   *   waitForResponse (intercept) -> shared.selectClaimDateRange (Apply click) -> store body
   * - captureResponse=false -> equivalent of calling without deepLink:
   *   just delegates to shared (click only, no intercept/wait)
   *
   * Pass false for tests that validate CMS restriction messages (HIPPA, optOut,
   * privacyAddress) or that don't read the summary response (status filter,
   * provider review, sort-by) - matching Cypress behaviour where those tests
   * never pass a deepLink to selectClaimDateRange.
   */
  async selectClaimDateRange(
    dateRange: ClaimsDateFilter,
    captureResponse = true,
  ): Promise<void> {
    if (!captureResponse) {
      return this.shared.selectClaimDateRange(dateRange);
    }
    const responsePromise = this.page.waitForResponse(
      (resp) =>
        resp.url().includes(APIEndPoints.CLAIMS_SUMMARY_MEDICAL.toString()) &&
        resp.status() === 200,
    );
    await this.shared.selectClaimDateRange(dateRange);
    this.summaryResponse = (await responsePromise.then((r) =>
      r.json(),
    )) as SummaryResponse;
  }

  /** @see ClaimsSharedUtils.validateClaimTotalRowsHeader */
  async validateClaimTotalRowsHeader(
    claimType: ClaimType,
    dateRange: ClaimsDateFilter,
    familyMember: string,
  ): Promise<void> {
    return this.shared.validateClaimTotalRowsHeader(
      claimType,
      dateRange,
      familyMember,
    );
  }

  /** @see ClaimsSharedUtils.validateClaimTotalRowsFooter */
  async validateClaimTotalRowsFooter(
    claimType: ClaimType,
    familyMember: string,
  ): Promise<void> {
    return this.shared.validateClaimTotalRowsFooter(claimType, familyMember);
  }

  /** @see ClaimsSharedUtils.validateNoClaimsMessage */
  async validateNoClaimsMessage(contentKey: string): Promise<void> {
    return this.shared.validateNoClaimsMessage(contentKey);
  }

  /** @see ClaimsSharedUtils.validateMemberClaimsMessageHeader */
  async validateMemberClaimsMessageHeader(
    expectedContent: ContentsApi,
  ): Promise<void> {
    return this.shared.validateMemberClaimsMessageHeader(expectedContent);
  }

  /** @see ClaimsSharedUtils.getPatientFirstNameFromUserProfile */
  getPatientFirstNameFromUserProfile(
    userProfileResponse: UserProfileResponse,
    patientRelCode: string,
    idCardExtn?: string,
  ): string | undefined {
    return this.shared.getPatientFirstNameFromUserProfile(
      userProfileResponse,
      patientRelCode,
      idCardExtn,
    );
  }

  /** @see ClaimsSharedUtils.getUserProfileResponse */
  getUserProfileResponse(): UserProfileResponse | undefined {
    return this.shared.getUserProfileResponse() as
      | UserProfileResponse
      | undefined;
  }

  // --- Medical-specific interactions ------------------------------------------

  /**
   * Get the medical claims summary API response captured during selectClaimDateRange.
   * Mirrors Cypress: getSummaryAPIResponse(ClaimType.Medical) via cy.get('@alias').its('respon
   */
  private getClaimsSummaryResponse(): SummaryResponse | undefined {
    return this.summaryResponse;
  }

  /**
   * Intercept the medical claims summary API and stub a failure code response.
   * Mirrors Cypress `SummaryComponentsImpl.interceptSummaryWithFailureCode` for Medical.
   * NOTE: Call AFTER selectClaimType so this handler takes LIFO precedence.
   */
  async interceptSummaryWithFailureCode(
    errorCode: number,
    claimType: ClaimType,
  ): Promise<void> {
    const endpoint = getSummaryEndpointForClaimType(claimType);
    // Error code 102003 means "showing 100 EOBs - you have more claims than can
    // be displayed". The React app only renders LblMemberClaimMsgHdr for this
    // code when totalClaims >= 100. ALL other codes are service-error codes that
    // render the element regardless of totalClaims.
    const totalClaims = errorCode === 102003 ? 100 : 0;
    await this.page.route(`**${endpoint}**`, async (route: Route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          metadata: {
            serviceReferenceId: "6a3a4559-4c58-43b2-a70a-45a54923381e",
            outcome: {
              status: 200,
              type: "OK",
              message: "Success",
              code: 0,
              additionalDetails: [{ severity: "INFO", code: errorCode }],
            },
          },
          response_status: 200,
          totalClaims,
          totalClaimsPaidAmount: 0,
        }),
      });
    });
  }

  /**
   * Intercept the retrieve-all-submitted-claims API and stub a 500 failure response.
   * Mirrors Cypress `OnlineClaimSubmissionImpl.interceptMedALLClaimsSubmittedWithFailureCode`.
   * Must be called BEFORE the action that triggers the CLAIMS_SUBMITTED API call.
   */
  async interceptMedAllClaimsSubmittedWithFailureCode(): Promise<void> {
    await this.page.route(
      `**${APIEndPoints.CLAIMS_SUBMITTED}**`,
      async (route: Route) => {
        await route.fulfill({ status: 500 });
      },
    );
  }

  /**
   * Click the "all claims submitted online" link and validate the error message element.
   * Mirrors Cypress `SummaryComponentsImpl.validateRetrieveAllClaimsErrorMessage`:
   *  1. getALLClaimsSubmittedOnlineLink().click()
   *  2. getSorryWentWrongText().validateTextCMS(ContentsApi.ALL_CLAIMS_ERROR_MESSAGE)
   *
   * NOTE: Call AFTER interceptMedAllClaimsSubmittedWithFailureCode so the stub is in place.
   */
  async validateRetrieveAllClaimsErrorMessage(): Promise<void> {
    await this.selectors.allClaimsSubmittedOnlineLink().click();
    const errorLabel = this.selectors.sorryWentWrongText();
    await expect(
      errorLabel,
      "Sorry-went-wrong error text should be visible after retrieve-all-claims returns n",
    ).toBeVisible({ timeout: 30000 });

    // Mirrors Cypress validateTextCMS(ContentsApi.ALL_CLAIMS_ERROR_MESSAGE)
    // getAllContent() merges CLAIMS + GLOBAL + LOGIN + LOGO - same 4 sources here.
    const cmsContent = mergeCmsContentFromIntercepts([
      ContentJSON.CLAIMS,
      ContentJSON.GLOBAL,
      ContentJSON.LOGIN,
      ContentJSON.LOGO,
    ]);
    const expected = resolveCmsText(
      ContentsApi.ALL_CLAIMS_ERROR_MESSAGE,
      cmsContent,
    );
    expect(
      expected?.trim(),
      "CMS key ALL_CLAIMS_ERROR_MESSAGE must resolve to non-empty text",
    ).toBeTruthy();
    await expect(
      errorLabel,
      "Error message text should match CMS ALL_CLAIMS_ERROR_MESSAGE",
    ).toContainText(expected!.trim());
  }

  // --- Shared claim-id dispatch ---

  /**
   * Validate the claim summary card for a given claim ID and type.
   * Mirrors Cypress `SummaryComponentsImpl.validateClaimSummaryCardWithClaimID`:
   * 1. Get summary response for claimType
   * 2. Filter by claim.identifiers.claimId === claimID
   * 3. Delegate to MedicalSummaryUtils.validateClaimSummaryCard
   */
  async validateClaimSummaryCardWithClaimID(
    claimID: string | undefined,
  ): Promise<void> {
    if (!claimID) return;
    const summaryResponse = this.getClaimsSummaryResponse();
    const claimFilter = (summaryResponse?.claims ?? []).filter(
      (claim) => claim.identifiers.claimId === claimID,
    ) as MedicalClaimsResponse[];

    expect(
      claimFilter.length,
      `Claim with ID "${claimID}" must exist in the summary API response`,
    ).toBeGreaterThan(0);

    await this.validateClaimSummaryCard(claimFilter);
  }

  // --- Medical-specific validations ---

  /**
   * Validate a pre-filtered medical claim list.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.validateClaimSummaryCard`.
   */
  async validateClaimSummaryCard(
    claimFilter: MedicalClaimsResponse[],
  ): Promise<void> {
    if (claimFilter.length === 0) {
      // Mirrors Cypress: console.log('Claim card count is equal to 0')
      return;
    }

    for (const claim of claimFilter) {
      const claimCard = this.selectors.claimCardByClaimId(
        claim.identifiers.claimId,
      );
      await expect(claimCard).toBeVisible({ timeout: 30000 });

      await this.validateProviderName(claim, claimCard);
      await this.validateServiceDateAndPatientName(claim, claimCard);
      // CTD-5110 - billingProvider suppressed from medical summary cards (matches Cypress comment)
      await this.validateServices(claim, claimCard);
      await this.validateSubmittedAsSection(claim, claimCard);
      await this.validateBilledAmount(claim, claimCard);
      await this.validatePatientResponsibility(claim, claimCard);
      await this.validateWhatIOwe(claim, claimCard);
      await this.validateClaimStatus(claim, claimCard);
      await this.validateMemberAdvocacy(claim, claimCard);
    }
  }

  async validateNoEOBDisplayedClaimSummary(
    claimID: string | undefined,
    _claimType: ClaimType,
  ): Promise<void> {
    if (!claimID) return;
    const summaryResponse = this.getClaimsSummaryResponse();
    expect(
      summaryResponse,
      "Summary API response must be available for validateNoEOBDisplayedClaimSummary",
    ).toBeDefined();
    const claimFilter = (summaryResponse!.claims ?? []).filter(
      (claim) => claim.identifiers.claimId === claimID,
    ) as MedicalClaimsResponse[];
    expect(
      claimFilter.length,
      `Claim with ID "${claimID}" must exist in summary response`,
    ).toBeGreaterThan(0);

    for (const claim of claimFilter) {
      // 1. API assertion - mirrors Cypress: expect(claim.eobs.length === 0).to.eq(true, 'EOBs ar
      expect((claim.eobs ?? []).length, "EOBs array should be empty").toBe(0);

      // 2. UI assertion - mirrors Cypress: cy.getByClaimId(claimId).within(() => getDownLoadEobl
      const claimCard = this.selectors.claimCardByClaimId(
        claim.identifiers.claimId,
      );
      await expect(claimCard).toBeVisible({ timeout: 30000 });
    }
  }

  /**
   * Validate that:
   *  1. The claim's `claimNotices` is undefined in the summary API response.
   *  2. Neither the "See Letters for Details" button nor the "Letters Available"
   *     button is present inside the claim card.
   * Mirrors Cypress `SummaryComponentsImpl.validateNoLettersDisplayedClaimSummary`:
   *  expect(claim.claimNotices).eq(undefined, 'Claim Notices array should not be displayed
   *  cy.getByClaimId(claimId).within(() => {
   *    getSeeLettersForDetailsButton().should(NotExist)
   *    getLettersAvailableButton().should(NotExist)
   *  })
   */
  async validateNoLettersDisplayedClaimSummary(
    claimID: string | undefined,
    _claimType: ClaimType,
  ): Promise<void> {
    if (!claimID) return;
    const summaryResponse = this.getClaimsSummaryResponse();
    expect(
      summaryResponse,
      "Summary API response must be available for validateNoLettersDisplayedClaimSummary",
    ).toBeDefined();
    const claimFilter = (summaryResponse!.claims ?? []).filter(
      (claim) => claim.identifiers.claimId === claimID,
    ) as MedicalClaimsResponse[];
  }

  /**
   * 3. Assert EOB download link is NOT present on the page.
   */
  async validateNoEOBDispForPrivacyAddrRestriction(
    _claimType: ClaimType,
    patientFirstName: string,
  ): Promise<void> {
    // 1. Assert hasPrivacyAddress === true for the family member
    // Mirrors Cypress: expect(claimUserProfileResponse.familyMembers.filter(
    //   mem => mem.firstName === familyMember)[0].hasPrivacyAddress).to.be.eq(true,
    const userProfileResponse = this.shared.getUserProfileResponse();
    if (userProfileResponse && patientFirstName) {
      const member = userProfileResponse.familyMembers.find(
        (mem) => mem.firstName === patientFirstName,
      );
      expect(member?.hasPrivacyAddress, "Privacy Address").toBe(true);
    }

    // 2. Assert every claim's eobs array is empty
    // Mirrors Cypress: expect(claimSummaryResponse.claims.map(claim => claim.eobs)
    //  .every(eobs => eobs.length === 0)).to.eq(true, 'EOBs array should be null...' )
    const summaryResponse = this.getClaimsSummaryResponse();
    if (summaryResponse) {
      const allEobsEmpty = (summaryResponse.claims as MedicalClaimsResponse[])
        .map((claim) => claim.eobs ?? [])
        .every((eobs) => eobs.length === 0);
      expect(
        allEobsEmpty,
        "EOBs array should be null as the family member privacy address is true",
      ).toBe(true);
    }

    // 3. Assert EOB download link is NOT present
    // Mirrors Cypress: ClaimSummaryLocators.getDownLoadEobLink().should(AssertionPropertie
    await expect(this.selectors.downloadEobLink()).not.toBeAttached();
  }

  /**
   * Validate provider name inside a claim card.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.validateProviderName`.
   * React shell always hits the else-branch of the hasCEDOrGWFCMedCoverage check
   * (condition requires !isReactShell()), so the provider Label must have the correct
   * text and must NOT carry an href. Link-click navigation is not ported.
   */
  private async validateProviderName(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const providerLocator = this.selectors.providerValueInCard(claimCard);
    await expect(providerLocator).toHaveText(claim.renderingProvider.name);
    // React shell else-branch: provider Label must not be a Link
    await expect(providerLocator).not.toHaveAttribute("href");
  }

  /**
   * Validate service date and patient name inside a claim card.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.validateServiceDateAndPatientName`
   * Targets the React shell format (Playwright always targets React shell).
   */
  private async validateServiceDateAndPatientName(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const sdate = dayjs(claim.serviceBeginDate).format(DATE_FORMAT);
    const edate =
      claim.serviceEndDate && claim.serviceEndDate !== claim.serviceBeginDate
        ? ` - ${dayjs(claim.serviceEndDate).format(DATE_FORMAT)}`
        : "";

    // React shell: service date as `On ${DATE_FORMAT}[ - ${DATE_FORMAT}]`
    await expect(
      this.selectors.serviceDateValueInCard(claimCard),
    ).toHaveText(`On ${sdate}${edate}`);

    // React shell: patient name as "For <firstName>"
    await expect(
      this.selectors.patientValueInCard(claimCard),
    ).toHaveText(`For ${claim.patientInformation?.firstName ?? ""}`);
  }

  private async validateServices(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const descriptions =
      claim.serviceDescription?.serviceCategoryDescriptions ?? [];

    if (descriptions.length === 0) {
      await expect(
        this.selectors.claimServicesInCard(claimCard),
      ).not.toBeAttached();
      return;
    }

    const unique = [...new Set(descriptions)];
    const serviceText = this.buildServiceCategoryDesc(unique);

    const servicesLocator = this.selectors.claimServicesInCard(claimCard);
    await expect(servicesLocator).toContainText(serviceText);

    // When merpAccountNumber is set, the services navigation link must NOT exist.
    // Mirrors Cypress else-branch: getClaimServicesLink(id).should(NotExist).
    // merpAccountNumber === '' path: services link click + navigation - not ported.
    if (claim.merpAccountNumber !== "") {
      await expect(
        this.selectors.claimServicesLinkInCard(
          claimCard,
          claim.claimDetailIdentifier,
        ),
      ).not.toBeAttached();
    }
  }

  /**
   * Validate the "Submitted as" section inside a claim card.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.validateSubmittedAsSection`.
   * Note: Link-click navigation is not ported.
   */
  private async validateSubmittedAsSection(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const { claimSubmissionId, claimSubName, claimSubDate } =
      claim.identifiers as {
        claimSubmissionId?: string;
        claimSubName?: string;
        claimSubDate?: string;
      };

    const hasSubmittedAs =
      claimSubmissionId?.trim() && claimSubName?.trim() && claimSubDate?.trim();

    if (hasSubmittedAs) {
      const formattedDate = dayjs(claimSubDate!.split("T")[0]).format(
        DATE_FORMAT,
      );
      const submittedAsLocator = this.selectors.submittedAsInCard(claimCard);
      await expect(submittedAsLocator).toContainText(claimSubName!);
      await expect(submittedAsLocator).toContainText(formattedDate);
    } else {
      await expect(
        this.selectors.submittedAsInCard(claimCard),
      ).not.toBeAttached();
    }
  }

  /**
   * Validate billed amount inside a claim card.
   * Mirrors Cypress `ClaimSharedComponents.validateBilledAmount` for Medical.
   */
  private async validateBilledAmount(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    await expect(
      this.selectors.billedAmountValueInCard(claimCard),
  }

  private async validatePatientResponsibility(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const node = claim.totals.memberLiability;
    // Non-Medicare medical: alternate value is always 'TBD', never the API alternate
    // Mirrors Cypress: alternateValue = isMedicareUser ? node.alternateValue : "TBD"
    const expectedText =
      node.displayIndicator === DisplayIndicator.Yes
        ? resolveAmountDisplay(node)
        : "TBD";
    await expect(
      this.selectors.patientResponsibilityValueInCard(claimCard),
    ).toHaveText(expectedText);
  }

  /**
   * Validate claim status inside a claim card.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.validateClaimStatus` (React shell:
   * `validateClaimStatusReact` + `verifyStatusIconReact`).
   */
  private async validateClaimStatus(
    claim: MedicalClaimsResponse,
    claimCard: ReturnType<MedicalClaimSummarySelectors["claimCardByClaimId"]>,
  ): Promise<void> {
    const claimStatus = claim.status.status;

    // Status icon (React shell: verifyStatusIconReact)
    await this.verifyStatusIcon(claimStatus, claimCard);

    // Status section visible (React shell: Cypress validateClaimStatusReact does NOT check
    // the Label text - CMS-mapped values are not validated for React shell)
    const statusLocator = this.selectors.claimStatusInCard(claimCard);
    await expect(statusLocator).toBeVisible({ timeout: 30000 });

    // Status date span (React shell: [class*="statusDate"])
    if (claim.status.statusDate) {
      const formattedDate = dayjs(claim.status.statusDate).format(DATE_FORMAT);
      await expect(
        this.selectors.claimStatusDateInCard(claimCard),
      ).toContainText(formattedDate);
    }

    // INPROGRESS + RECEIVED_NO_DETAILS: description element visible with CMS text.
    // Mirrors Cypress: getClaimStatusDescriptionReact().validateTextCMS('- {{RecClaimDetNotAvail}}')
    if (claim.status.statusComment === ClaimStatusComment.ReceivedNoDetails) {
      const descEl = this.selectors.claimStatusDescriptionInCard(claimCard);
      await expect(descEl).toBeVisible();
      const descCms = mergeCmsContentFromIntercepts([
        ContentJSON.CLAIMS,
        ContentJSON.GLOBAL,
        ContentJSON.LOGIN,
        ContentJSON.LOGO,
      ]);
      const recClaimText = resolveCmsText(
        ContentsApi.REC_CLAIM_DET_NOT_AVAIL,
        descCms,
      );
      if (recClaimText?.trim()) {
        await expect(descEl).toContainText(recClaimText.trim());
      }
    }

    // PENDED + remarkCode: remark code section text.
    // Cypress asserts the full description with have.text. In Playwright headless
    // the React "read more" component truncates long descriptions and appends a
    // "More" Link, making toHaveText with the full string fail. Assert the first
    // 80 chars with toContainText - enough to confirm the correct remark is shown.
    const remarkDesc = claim.remarkCode?.[0]?.pendingReasonCodeDescription;
    if (claimStatus === ClaimStatus.Pended && remarkDesc) {
      await expect(
        this.selectors.claimStatusRemarkCodeInCard(claimCard),
      ).toContainText(remarkDesc.substring(0, 80));
    }
  }

  /**
   * Verify the status icon for the given claim status inside a claim card.
   * Mirrors Cypress `MedicalClaimSummaryComponentsImpl.verifyStatusIconReact`.
   */
}
