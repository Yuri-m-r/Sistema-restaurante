// ---------- Server types ----------
export type CompanyRole = "owner" | "admin";

export type Company = {
  id: string;
  name: string;
  cnpj: string;
  createdAt: string;
};

export type CompanyMember = {
  id: string;
  companyId: string;
  userId: string;
  role: CompanyRole;
};

// ---------- Return RPC create company type ----------
export type CompanyMembership = {
  company: Company;
  membership: CompanyMember;
};

// ---------- Modal state types ----------
export type FirstAccessModal = "create-company" | "accept-invite" | null;

// ---------- Create company types ----------
export type CreateCompanyFormValues = {
  name: string;
  cnpj: string;
};

export type CreateCompanyParams = CreateCompanyFormValues;

// ---------- Create company modal props ----------
export type CreateCompanyModalProps = {
  onClose: () => void;
};

// ---------- Accept invite types ----------
export type AcceptInviteFormValues = {
  code: string;
};

export type AcceptInviteParams = AcceptInviteFormValues;

// ---------- Accept invite modal props ----------
export type AcceptInviteModalProps = {
  onClose: () => void;
};

// ---------- Company membership RPC result ----------
export type CompanyMembershipRpcResult = {
  company: Record<string, unknown>;
  membership: Record<string, unknown>;
};

// ---------- Company invite types ----------
export type CompanyInvite = {
  id: string;
  code: string;
  createdAt: string;
  expiresAt: string;
};

export type CompanyInviteRpcResult = Record<string, unknown>;

// ---------- Send invite modal props ----------
export type SendInviteModalProps = {
  onClose: () => void;
};
