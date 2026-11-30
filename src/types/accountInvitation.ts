export interface AccountInvitation {
  accountStatus?: 'DISABLED' | 'CONFIGURED' | 'LINK_PENDING' | 'NOT_PROVISIONED' | 'PENDING_PASSWORD_SETUP';
  invitationStatus?: 'NOT_SENT' | 'SENDING' | 'SENT' | 'FAILED' | 'UNCERTAIN' | 'RATE_LIMITED' | 'EXPIRED' |
    'ADMIN_REQUIRED' | 'ACCOUNT_CONFLICT' | 'NOT_ELIGIBLE';
}

export const accountStatusLabels: Record<NonNullable<AccountInvitation['accountStatus']>, string> = {
  DISABLED: 'Account disabled',
  CONFIGURED: 'Password configured',
  LINK_PENDING: 'Waiting for existing account confirmation',
  NOT_PROVISIONED: 'Account not provisioned',
  PENDING_PASSWORD_SETUP: 'Waiting for password setup',
};

export function invitationMessage(status: AccountInvitation['invitationStatus']) {
  switch (status) {
    case 'SENT': return 'Invitation accepted by the email server.';
    case 'FAILED': return 'Email delivery failed. Retry the invitation after the cooldown.';
    case 'UNCERTAIN': return 'The email server did not confirm delivery. Check with the recipient before retrying.';
    case 'RATE_LIMITED': return 'Email sending limit reached. Try again later.';
    case 'EXPIRED': return 'The invitation expired. Send a new invitation.';
    case 'ADMIN_REQUIRED': return 'An authorized administrator must send the account invitation.';
    case 'ACCOUNT_CONFLICT': return 'The account could not be linked. Ask an administrator to review the email.';
    case 'NOT_ELIGIBLE': return 'This account is currently ineligible for a setup invitation.';
    case 'SENDING': return 'Invitation delivery is pending.';
    default: return 'No invitation has been recorded.';
  }
}
