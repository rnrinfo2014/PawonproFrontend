import { ChartData, ProjectData, GoldSilverChartData, GoldSilverRate } from '../types';

export const barChartData: ChartData[] = [
  { name: 'Jan', uv: 400, pv: 240 },
  { name: 'Feb', uv: 300, pv: 139 },
  { name: 'Mar', uv: 200, pv: 980 },
  { name: 'Apr', uv: 278, pv: 390 },
  { name: 'May', uv: 189, pv: 480 },
  { name: 'Jun', uv: 239, pv: 380 },
  { name: 'Jul', uv: 349, pv: 430 },
];

export const lineChartData: ChartData[] = [
    { name: 'Jan', uv: 120, pv: 320 },
    { name: 'Feb', uv: 200, pv: 180 },
    { name: 'Mar', uv: 150, pv: 400 },
    { name: 'Apr', uv: 350, pv: 250 },
    { name: 'May', uv: 280, pv: 420 },
    { name: 'Jun', uv: 450, pv: 350 },
    { name: 'Jul', uv: 400, pv: 500 },
];

export const projectsData: ProjectData[] = [
  {
    name: "Horizon UI PRO",
    logo: "https://horizon-ui.com/chakra-pro/static/media/logo.924249723336a35a5a67.png",
    members: ["https://i.pravatar.cc/150?img=1", "https://i.pravatar.cc/150?img=2", "https://i.pravatar.cc/150?img=3"],
    budget: "$14,000",
    progression: 65.5,
  },
  {
    name: "Add Progress Track",
    logo: "https://horizon-ui.com/chakra-pro/static/media/logo.924249723336a35a5a67.png",
    members: ["https://i.pravatar.cc/150?img=4", "https://i.pravatar.cc/150?img=5"],
    budget: "$3,000",
    progression: 15.5,
  },
  {
    name: "Fix Platform Errors",
    logo: "https://horizon-ui.com/chakra-pro/static/media/logo.924249723336a35a5a67.png",
    members: ["https://i.pravatar.cc/150?img=6"],
    budget: "Not set",
    progression: 100,
  },
  {
    name: "Launch our Mobile App",
    logo: "https://horizon-ui.com/chakra-pro/static/media/logo.924249723336a35a5a67.png",
    members: ["https://i.pravatar.cc/150?img=7", "https://i.pravatar.cc/150?img=8", "https://i.pravatar.cc/150?img=9"],
    budget: "$32,000",
    progression: 100,
  },
    {
    name: "Redesign New Website",
    logo: "https://horizon-ui.com/chakra-pro/static/media/logo.924249723336a35a5a67.png",
    members: ["https://i.pravatar.cc/150?img=10", "https://i.pravatar.cc/150?img=11"],
    budget: "$2,000",
    progression: 25.5,
  },
];

export const goldSilverChartData: GoldSilverChartData[] = [
    { name: 'Mon', gold: 7450, silver: 98 },
    { name: 'Tue', gold: 7480, silver: 97 },
    { name: 'Wed', gold: 7520, silver: 99 },
    { name: 'Thu', gold: 7490, silver: 96 },
    { name: 'Fri', gold: 7500, silver: 95 },
    { name: 'Sat', gold: 7505, silver: 95 },
    { name: 'Sun', gold: 7510, silver: 95 },
];

// Fix: Updated objects to match the GoldSilverRate interface.
export const historicalRatesData: GoldSilverRate[] = [
  { id: 1, date: '2023-10-27', gold_rate_per_gram: 7510, silver_rate_per_gram: 95, company_id: 1, created_by: 1, created_at: '2023-10-27T10:00:00Z' },
  { id: 2, date: '2023-10-26', gold_rate_per_gram: 7505, silver_rate_per_gram: 95, company_id: 1, created_by: 1, created_at: '2023-10-26T10:00:00Z' },
  { id: 3, date: '2023-10-25', gold_rate_per_gram: 7500, silver_rate_per_gram: 95.5, company_id: 1, created_by: 1, created_at: '2023-10-25T10:00:00Z' },
  { id: 4, date: '2023-10-24', gold_rate_per_gram: 7490, silver_rate_per_gram: 96, company_id: 1, created_by: 1, created_at: '2023-10-24T10:00:00Z' },
  { id: 5, date: '2023-10-23', gold_rate_per_gram: 7520, silver_rate_per_gram: 99, company_id: 1, created_by: 1, created_at: '2023-10-23T10:00:00Z' },
  { id: 6, date: '2023-10-22', gold_rate_per_gram: 7480, silver_rate_per_gram: 97.2, company_id: 1, created_by: 1, created_at: '2023-10-22T10:00:00Z' },
  { id: 7, date: '2023-10-21', gold_rate_per_gram: 7450, silver_rate_per_gram: 98, company_id: 1, created_by: 1, created_at: '2023-10-21T10:00:00Z' },
];