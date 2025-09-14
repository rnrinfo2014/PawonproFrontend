

export interface UserData {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  company_id: number;
  created_at: string;
}

export interface CompanyData {
    id: number;
    name: string;
    address: string;
    city: string;
    phone_number: string;
    logo: string | null;
    license_no: string;
    status: 'active' | 'inactive';
    financial_year_start: string;
    financial_year_end: string;
}

export interface ChartData {
  name: string;
  uv: number;
  pv: number;
}

export interface ProjectData {
  name: string;
  logo: string;
  members: string[];
  budget: string;
  progression: number;
}

export interface GoldSilverChartData {
  name: string;
  gold: number;
  silver: number;
}

export interface GoldSilverRate {
  id: number;
  date: string;
  gold_rate_per_gram: number;
  silver_rate_per_gram: number;
  company_id: number;
  created_by: number;
  created_at: string;
}

export interface Area {
  id: number;
  name: string;
  company_id: number;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Customer {
  id: number;
  name: string;
  address: string;
  city: string;
  area_id: number;
  phone: string;
  id_proof_type: string;
  id_image: string | null;
  status: 'active' | 'inactive';
  company_id: number;
  created_by: number;
  created_at: string;
  acc_code: string;
}

export interface Account {
  account_id: number;
  account_name: string;
  account_code: string;
  parent_id: number | null;
  account_type: 'Asset' | 'Liability' | 'Income' | 'Expense' | 'Equity';
  group_name: string;
  is_active: boolean;
  company_id: number;
}

export interface JewellType {
  id: number;
  type_name: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface JewellRate {
  id: number;
  date: string;
  jewell_type_id: number;
  rate: number;
  created_by: number;
  created_at: string;
}

export interface Scheme {
  id: number;
  jewell_category: string;
  jewell_type_id: number;
  scheme_name: string;
  prefix: string;
  interest_rate_monthly: number;
  duration: number; // in months
  loan_allowed_percent: number;
  slippage_percent: number;
  status: 'active' | 'inactive';
  acc_code: string;
  company_id: number;
  created_at: string;
}

export interface JewellDesign {
  id: number;
  design_name: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface JewellCondition {
  id: number;
  condition: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface PledgeItem {
  id: string; // temp client-side id
  jewell_design_id: number | null;
  jewell_design_name?: string;
  jewell_condition_id: number | null;
  weight: number;
  net_weight: number;
  valuation: number;
  rate: number;
  imageFile?: File | null; // For upload
  imagePreview?: string | null; // For UI
}