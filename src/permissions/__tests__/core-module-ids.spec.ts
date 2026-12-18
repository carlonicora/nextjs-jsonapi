import { describe, expect, it } from "vitest";
import type { ModuleFactory, ModuleWithPermissions } from "..";
import { CoreModuleId } from "..";
import { AccountDeletionModule } from "../../features/account-deletion/account-deletion.module";
import { AiConnectionModule } from "../../features/ai-connection/ai-connection.module";
import { analyticsModules } from "../../features/analytics/analytics.modules";
import { AssistantModule } from "../../features/assistant/AssistantModule";
import { AssistantActionModule } from "../../features/assistant-action/AssistantActionModule";
import { AssistantMessageModule } from "../../features/assistant-message/AssistantMessageModule";
import { AuditLogModule } from "../../features/audit-log/audit-log.module";
import { AuthModule } from "../../features/auth/auth.module";
import { BackupCodeVerifyModule } from "../../features/auth/backup-code-verify.module";
import { PasskeyAuthenticationOptionsModule } from "../../features/auth/passkey-authentication-options.module";
import { PasskeyRegistrationOptionsModule } from "../../features/auth/passkey-registration-options.module";
import { PasskeyRegistrationVerifyModule } from "../../features/auth/passkey-registration-verify.module";
import { PasskeyRenameModule } from "../../features/auth/passkey-rename.module";
import { PasskeyVerifyLoginModule } from "../../features/auth/passkey-verify-login.module";
import { PasskeyModule } from "../../features/auth/passkey.module";
import { PendingRegistrationModule } from "../../features/auth/pending-registration.module";
import { TotpAuthenticatorModule } from "../../features/auth/totp-authenticator.module";
import { TotpSetupModule } from "../../features/auth/totp-setup.module";
import { TotpVerifyLoginModule } from "../../features/auth/totp-verify-login.module";
import { TotpVerifyModule } from "../../features/auth/totp-verify.module";
import { TwoFactorChallengeModule } from "../../features/auth/two-factor-challenge.module";
import { TwoFactorEnableModule } from "../../features/auth/two-factor-enable.module";
import { TwoFactorStatusModule } from "../../features/auth/two-factor-status.module";
import { BILLING_SECTION_MODULE_ID } from "../../features/billing/modules/billing.module";
import { BLOG_MODULE_ID } from "../../features/blog/types/blog.constants";
import { ChunkModule } from "../../features/chunk/ChunkModule";
import { ContentModule } from "../../features/content/content.module";
import {
  DiscordConnectConfirmationModule,
  DiscordConnectIntentModule,
  DiscordConnectionModule,
} from "../../features/discord-connection/discord-connection.module";
import { EmailAutomationCandidateModule } from "../../features/email-automation/EmailAutomationCandidateModule";
import { EmailAutomationEnrollmentModule } from "../../features/email-automation/EmailAutomationEnrollmentModule";
import { EmailAutomationModule } from "../../features/email-automation/EmailAutomationModule";
import { EmailAutomationStepModule } from "../../features/email-automation/EmailAutomationStepModule";
import { EmailAutomationTriggerModule } from "../../features/email-automation/EmailAutomationTriggerModule";
import { EmailBlastAudienceModule } from "../../features/email-blast/EmailBlastAudienceModule";
import { EmailBlastDeliveryModule } from "../../features/email-blast/EmailBlastDeliveryModule";
import { EmailBlastModule } from "../../features/email-blast/EmailBlastModule";
import { HandbookPageModule } from "../../features/handbook/HandbookPageModule";
import { HandbookSectionModule } from "../../features/handbook/HandbookSectionModule";
import { HandbookThreadMessageModule } from "../../features/handbook/HandbookThreadMessageModule";
import { HandbookThreadModule } from "../../features/handbook/HandbookThreadModule";
import { OAuthModule } from "../../features/oauth/oauth.module";
import { PushModule } from "../../features/push/push.module";
import { ModulePathsModule, PermissionMappingModule, RbacMatrixModule } from "../../features/rbac/rbac.module";
import { referralAdminModules } from "../../features/referral/referral-admin.modules";
import { ReferralStatsModule } from "../../features/referral/referral-stats.module";
import { ReferralModule } from "../../features/referral/referral.module";
import {
  TokenUsageAdminBreakdownModule,
  TokenUsageAdminSummaryModule,
  TokenUsageAdminTimelineModule,
} from "../../features/tokenusage/tokenusage-admin.module";
import { tokenUsageModules } from "../../features/tokenusage/tokenusage.modules";
import { WaitlistStatsModule } from "../../features/waitlist/waitlist-stats.module";
import { WaitlistModule } from "../../features/waitlist/waitlist.module";

const passThrough: ModuleFactory = (params) => params as ModuleWithPermissions;

const API = {
  Auth: "035fe8a6-d467-40c0-9d1d-6a87f0dd286e",
  Company: "f9e77c8f-bfd1-4fd4-80b0-e1d891ab7113",
  Feature: "025fdd23-2803-4360-9fd9-eaa3612c2e23",
  HowTo: "6f975207-0df3-4c0d-b541-ed5dc04487b2",
  Notification: "9259d704-c670-4e77-a3a1-a728ffc5be3d",
  Role: "9f6416e6-7b9b-4e1a-a99f-833191eca8a9",
  S3: "db41ba46-e171-4324-8845-99353eba8568",
  User: "04cfc677-0fd2-4f5e-adf4-2483a00c0277",
  Assistant: "1d30b63e-c5e9-46a4-b26e-91ad397c75af",
  Billing: "8db0b573-9ba3-48c9-8a2d-6f093d339048",
  Analytics: "a057a946-f835-4b7e-bf11-226308d230b5",
  Waitlist: "ceed89c9-54ee-4168-9a41-045ccabbe822",
  EmailAutomation: "ac29ede6-6c80-4e99-9e88-732cc3efb946",
  TokenUsage: "15fba3d5-4637-4fa4-8d30-b33227ddba43",
  AiConnection: "73960c40-4501-4aae-a3f1-c187b6a6af8c",
  Audit: "445cf50b-2a5c-4c73-83a1-2f23e9989a59",
  Push: "b7abe58f-908d-4fb7-893e-9584dff17c70",
  Referral: "d792daf3-2296-46ae-9408-daf9c122029a",
  Content: "bd6d9360-c816-4e8a-aabe-d5ca03408067",
  Chunk: "3b60a9ff-e511-4683-9411-f1a11a80b498",
  KeyConcept: "f69f5384-d4aa-4001-920d-95d8fa572198",
  Handbook: "7b04d088-3512-4554-852a-c26804e618ec",
  OAuthClient: "f7812e20-16d6-44a0-bcd5-2b47a44808e9",
  Blog: "c1d0e6a2-4b8f-4f3e-9a7d-2e5b8c6f1a90",
  EmailBlast: "5d8e2b7a-3c41-4f6e-9a12-7b0c4e8d2f63",
  Skill: "ad3bdb3d-9472-4de8-b080-6046b25118d6",
};

type Section = keyof typeof API;

describe("CoreModuleId in the web library", () => {
  it("copies the API's CoreModuleId exactly", () => {
    expect(CoreModuleId).toEqual(API);
    expect(Object.keys(CoreModuleId)).toEqual(Object.keys(API));
  });

  it("agrees with the Blog and Billing constants", () => {
    expect(CoreModuleId.Blog).toBe(BLOG_MODULE_ID);
    expect(CoreModuleId.Billing).toBe(BILLING_SECTION_MODULE_ID);
  });

  it.each<[string, Section, () => ModuleWithPermissions]>([
    ["AssistantModule", "Assistant", () => AssistantModule(passThrough)],
    ["AssistantActionModule", "Assistant", () => AssistantActionModule(passThrough)],
    ["AssistantMessageModule", "Assistant", () => AssistantMessageModule(passThrough)],
    ["AiConnectionModule", "AiConnection", () => AiConnectionModule(passThrough)],
    ["ChunkModule", "Chunk", () => ChunkModule(passThrough)],
    ["EmailAutomationModule", "EmailAutomation", () => EmailAutomationModule(passThrough)],
    ["EmailAutomationCandidateModule", "EmailAutomation", () => EmailAutomationCandidateModule(passThrough)],
    ["EmailAutomationStepModule", "EmailAutomation", () => EmailAutomationStepModule(passThrough)],
    ["EmailAutomationEnrollmentModule", "EmailAutomation", () => EmailAutomationEnrollmentModule(passThrough)],
    ["EmailAutomationTriggerModule", "EmailAutomation", () => EmailAutomationTriggerModule(passThrough)],
    ["AuditLogModule", "Audit", () => AuditLogModule(passThrough)],
    ["EmailBlastModule", "EmailBlast", () => EmailBlastModule(passThrough)],
    ["EmailBlastDeliveryModule", "EmailBlast", () => EmailBlastDeliveryModule(passThrough)],
    ["EmailBlastAudienceModule", "EmailBlast", () => EmailBlastAudienceModule(passThrough)],
    ["HandbookPageModule", "Handbook", () => HandbookPageModule(passThrough)],
    ["HandbookSectionModule", "Handbook", () => HandbookSectionModule(passThrough)],
    ["HandbookThreadModule", "Handbook", () => HandbookThreadModule(passThrough)],
    ["HandbookThreadMessageModule", "Handbook", () => HandbookThreadMessageModule(passThrough)],
    ["PushModule", "Push", () => PushModule(passThrough)],
    ["PermissionMappingModule", "Role", () => PermissionMappingModule(passThrough)],
    ["ModulePathsModule", "Role", () => ModulePathsModule(passThrough)],
    ["RbacMatrixModule", "Role", () => RbacMatrixModule(passThrough)],
    ["ContentModule", "Content", () => ContentModule(passThrough)],
    ["TokenUsageAdminSummaryModule", "TokenUsage", () => TokenUsageAdminSummaryModule(passThrough)],
    ["TokenUsageAdminTimelineModule", "TokenUsage", () => TokenUsageAdminTimelineModule(passThrough)],
    ["TokenUsageAdminBreakdownModule", "TokenUsage", () => TokenUsageAdminBreakdownModule(passThrough)],
    ["ReferralModule", "Referral", () => ReferralModule(passThrough)],
    ["ReferralStatsModule", "Referral", () => ReferralStatsModule(passThrough)],
    ["WaitlistModule", "Waitlist", () => WaitlistModule(passThrough)],
    ["WaitlistStatsModule", "Waitlist", () => WaitlistStatsModule(passThrough)],
    ["OAuthModule", "OAuthClient", () => OAuthModule(passThrough)],
    ["AuthModule", "Auth", () => AuthModule(passThrough)],
    ["PendingRegistrationModule", "Auth", () => PendingRegistrationModule(passThrough)],
    ["BackupCodeVerifyModule", "User", () => BackupCodeVerifyModule(passThrough)],
    ["PasskeyModule", "User", () => PasskeyModule(passThrough)],
    ["PasskeyAuthenticationOptionsModule", "User", () => PasskeyAuthenticationOptionsModule(passThrough)],
    ["PasskeyRegistrationOptionsModule", "User", () => PasskeyRegistrationOptionsModule(passThrough)],
    ["PasskeyRegistrationVerifyModule", "User", () => PasskeyRegistrationVerifyModule(passThrough)],
    ["PasskeyRenameModule", "User", () => PasskeyRenameModule(passThrough)],
    ["PasskeyVerifyLoginModule", "User", () => PasskeyVerifyLoginModule(passThrough)],
    ["TotpAuthenticatorModule", "User", () => TotpAuthenticatorModule(passThrough)],
    ["TotpSetupModule", "User", () => TotpSetupModule(passThrough)],
    ["TotpVerifyModule", "User", () => TotpVerifyModule(passThrough)],
    ["TotpVerifyLoginModule", "User", () => TotpVerifyLoginModule(passThrough)],
    ["TwoFactorChallengeModule", "User", () => TwoFactorChallengeModule(passThrough)],
    ["TwoFactorEnableModule", "User", () => TwoFactorEnableModule(passThrough)],
    ["TwoFactorStatusModule", "User", () => TwoFactorStatusModule(passThrough)],
    ["DiscordConnectionModule", "Auth", () => DiscordConnectionModule(passThrough)],
    ["DiscordConnectIntentModule", "Auth", () => DiscordConnectIntentModule(passThrough)],
    ["DiscordConnectConfirmationModule", "Auth", () => DiscordConnectConfirmationModule(passThrough)],
    ["AccountDeletionModule", "Auth", () => AccountDeletionModule(passThrough)],
  ])("%s uses the %s section id", (_name, section, build) => {
    expect(build().moduleId).toBe(API[section]);
  });

  it.each<[string, Section, (factory: ModuleFactory) => Record<string, ModuleWithPermissions>, number]>([
    ["tokenUsageModules", "TokenUsage", tokenUsageModules, 6],
    ["referralAdminModules", "Referral", referralAdminModules, 4],
    ["analyticsModules", "Analytics", analyticsModules, 6],
  ])("every entry of %s uses the %s section id", (_name, section, build, count) => {
    const result = build(passThrough);
    expect(Object.keys(result)).toHaveLength(count);
    for (const entry of Object.values(result)) {
      expect(entry.moduleId).toBe(API[section]);
    }
  });
});
