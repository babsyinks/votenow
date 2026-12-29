describe("services index.js", () => {
  let services: typeof import("../../services");

  beforeEach(async () => {
    jest.resetModules();

    jest.mock("../../models", () => ({
      Votes: jest.fn(),
      Contestants: jest.fn(),
      Timer: jest.fn(),
      Code: jest.fn(),
      User: jest.fn(),
      Organization: jest.fn(),
      UserOrganization: jest.fn(),
      Election: jest.fn(),
      ElectionVoter: jest.fn(),
      KeyVoter: jest.fn(),
      KeyVoterEvent: jest.fn(),
    }));

    jest.mock("../../services/votesService", () =>
      jest.fn(() => ({ votesService: true })),
    );
    jest.mock("../../services/contestantsService", () =>
      jest.fn(() => ({ contestantsService: true })),
    );
    jest.mock("../../services/timerService", () =>
      jest.fn(() => ({ timerService: true })),
    );
    jest.mock("../../services/codeService", () =>
      jest.fn(() => ({ codeService: true })),
    );
    jest.mock("../../services/userService", () =>
      jest.fn(() => ({ userService: true })),
    );
    jest.mock("../../services/electionService", () =>
      jest.fn(() => ({ electionService: true })),
    );
    jest.mock("../../services/ballotService", () =>
      jest.fn(() => ({ ballotService: true })),
    );
    jest.mock("../../services/organizationManagementService", () =>
      jest.fn(() => ({ organizationManagementService: true })),
    );
    jest.mock("../../services/electionManagementService", () =>
      jest.fn(() => ({ electionManagementService: true })),
    );
    jest.mock("../../services/electionVotersService", () =>
      jest.fn(() => ({ electionVotersService: true })),
    );
    jest.mock("../../services/electionSettingsService", () =>
      jest.fn(() => ({ electionSettingsService: true })),
    );
    jest.mock("../../services/organizationService", () =>
      jest.fn(() => ({ organizationService: true })),
    );
    jest.mock("../../services/dashboardService", () =>
      jest.fn(() => ({ dashboardService: true })),
    );

    jest.mock("../../services/userManagementService", () =>
      jest.fn(() => ({ userManagementService: true })),
    );
    jest.mock("../../services/keyVotersService", () =>
      jest.fn(() => ({ keyVotersService: true })),
    );
    jest.mock("../../services/keyVoterEventsService", () =>
      jest.fn(() => ({ keyVoterEventsService: true })),
    );
    jest.mock("../../services/smsCreditsService", () =>
      jest.fn(() => ({ smsCreditsService: true })),
    );
    jest.mock("../../services/keyDeliveryService", () =>
      jest.fn(() => ({ keyDeliveryService: true })),
    );
    jest.mock("../../services/keySendingService", () =>
      jest.fn(() => ({ keySendingService: true })),
    );

    services = await import("../../services");
  });

  it("should export votesService", () => {
    expect(services.votesService).toEqual({ votesService: true });
  });

  it("should export contestantsService", () => {
    expect(services.contestantsService).toEqual({ contestantsService: true });
  });

  it("should export timerService", () => {
    expect(services.timerService).toEqual({ timerService: true });
  });

  it("should export codeService", () => {
    expect(services.codeService).toEqual({ codeService: true });
  });

  it("should export userService", () => {
    expect(services.userService).toEqual({ userService: true });
  });

  it("should export ballotService", () => {
    expect(services.ballotService).toEqual({ ballotService: true });
  });

  it("should export organizationManagementService", () => {
    expect(services.organizationManagementService).toEqual({
      organizationManagementService: true,
    });
  });

  it("should export electionManagementService", () => {
    expect(services.electionManagementService).toEqual({
      electionManagementService: true,
    });
  });

  it("should export electionVotersService", () => {
    expect(services.electionVotersService).toEqual({
      electionVotersService: true,
    });
  });

  it("should export electionSettingsService", () => {
    expect(services.electionSettingsService).toEqual({
      electionSettingsService: true,
    });
  });

  it("should export electionService", () => {
    expect(services.electionService).toEqual({ electionService: true });
  });

  it("should export organizationService", () => {
    expect(services.organizationService).toEqual({ organizationService: true });
  });

  it("should export dashboardService", () => {
    expect(services.dashboardService).toEqual({ dashboardService: true });
  });

  it("should export userManagementService", () => {
    expect(services.userManagementService).toEqual({
      userManagementService: true,
    });
  });

  it("should export keyVotersService", () => {
    expect(services.keyVotersService).toEqual({
      keyVotersService: true,
    });
  });

  it("should export keyVoterEventsService", () => {
    expect(services.keyVoterEventsService).toEqual({
      keyVoterEventsService: true,
    });
  });

  it("should export smsCreditsService", () => {
    expect(services.smsCreditsService).toEqual({
      smsCreditsService: true,
    });
  });

  it("should export keyDeliveryService", () => {
    expect(services.keyDeliveryService).toEqual({
      keyDeliveryService: true,
    });
  });

  it("should export keySendingService", () => {
    expect(services.keySendingService).toEqual({
      keySendingService: true,
    });
  });

  it("should export authService merging userService and codeService", () => {
    expect(services.authService).toEqual({
      userService: true,
      codeService: true,
    });
  });
});
