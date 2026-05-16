import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 3000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const res = await axios.post(`${api.defaults.baseURL}/auth/token/refresh/`, { refresh });
        localStorage.setItem('access_token', res.data.access);
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const MOCK = {
  '/students/': { results: [
    { id:1, hostel_id:'EH20260001', name:'Arjun Ravi',    email:'arjun@bu.edu',   phone:'9876500001', department:'Computer Science', year:2, roll_number:'BU20220001', status:'active',  gender:'M', parent_name:'Ravi Kumar',  parent_phone:'7765400001', room_info:{ block:'Block A', room:'A101', bed:'B1' } },
    { id:2, hostel_id:'EH20260002', name:'Karthik S',     email:'karthik@bu.edu', phone:'9876500002', department:'Electronics',      year:1, roll_number:'BU20220002', status:'active',  gender:'M', parent_name:'Suresh S',    parent_phone:'7765400002', room_info:null },
    { id:3, hostel_id:'EH20260003', name:'Muthu P',       email:'muthu@bu.edu',   phone:'9876500003', department:'Mechanical',       year:3, roll_number:'BU20220003', status:'active',  gender:'M', parent_name:'Pandi M',     parent_phone:'7765400003', room_info:{ block:'Block A', room:'A102', bed:'B2' } },
    { id:4, hostel_id:'EH20260004', name:'Rajkumar V',    email:'raj@bu.edu',     phone:'9876500004', department:'Civil',            year:4, roll_number:'BU20220004', status:'active',  gender:'M', parent_name:'Vel R',       parent_phone:'7765400004', room_info:null },
    { id:5, hostel_id:'EH20260005', name:'Senthil K',     email:'senthil@bu.edu', phone:'9876500005', department:'Mathematics',      year:2, roll_number:'BU20220005', status:'active',  gender:'M', parent_name:'Kumar K',     parent_phone:'7765400005', room_info:{ block:'Block B', room:'B101', bed:'B1' } },
    { id:6, hostel_id:'EH20260006', name:'Dinesh R',      email:'dinesh@bu.edu',  phone:'9876500006', department:'Computer Science', year:1, roll_number:'BU20220006', status:'active',  gender:'M', parent_name:'Raman D',     parent_phone:'7765400006', room_info:null },
    { id:7, hostel_id:'EH20260007', name:'Vignesh M',     email:'vig@bu.edu',     phone:'9876500007', department:'Electronics',      year:3, roll_number:'BU20220007', status:'active',  gender:'M', parent_name:'Murugan V',   parent_phone:'7765400007', room_info:{ block:'Block B', room:'B102', bed:'B1' } },
    { id:8, hostel_id:'EH20260008', name:'Praveen A',     email:'prav@bu.edu',    phone:'9876500008', department:'Mechanical',       year:2, roll_number:'BU20220008', status:'vacated', gender:'M', parent_name:'Arun P',      parent_phone:'7765400008', room_info:null },
    { id:9, hostel_id:'EH20260009', name:'Suresh B',      email:'suresh@bu.edu',  phone:'9876500009', department:'Civil',            year:1, roll_number:'BU20220009', status:'active',  gender:'M', parent_name:'Babu S',      parent_phone:'7765400009', room_info:{ block:'Block C', room:'C101', bed:'B3' } },
    { id:10,hostel_id:'EH20260010', name:'Harish T',      email:'harish@bu.edu',  phone:'9876500010', department:'Mathematics',      year:4, roll_number:'BU20220010', status:'active',  gender:'M', parent_name:'Thangam H',   parent_phone:'7765400010', room_info:null },
  ]},
  '/students/my-profile/': { id:1, hostel_id:'EH20260001', name:'Arjun Ravi', email:'arjun@bu.edu', phone:'9876500001', department:'Computer Science', year:2, roll_number:'BU20220001', status:'active', room_info:{ block:'Block A', room:'A101', bed:'B1' } },
  '/rooms/blocks/': { results: [
    { id:1, name:'Block A', total_floors:3, total_rooms:10, occupied_rooms:8 },
    { id:2, name:'Block B', total_floors:3, total_rooms:8,  occupied_rooms:6 },
    { id:3, name:'Block C', total_floors:2, total_rooms:6,  occupied_rooms:4 },
  ]},
  '/rooms/': { results: [
    { id:1, block:1, block_name:'Block A', room_number:'A101', floor:1, room_type:'double',    capacity:2, status:'full',        occupied_beds:2, vacant_beds:0 },
    { id:2, block:1, block_name:'Block A', room_number:'A102', floor:1, room_type:'double',    capacity:2, status:'available',   occupied_beds:1, vacant_beds:1 },
    { id:3, block:1, block_name:'Block A', room_number:'A201', floor:2, room_type:'triple',    capacity:3, status:'full',        occupied_beds:3, vacant_beds:0 },
    { id:4, block:2, block_name:'Block B', room_number:'B101', floor:1, room_type:'double',    capacity:2, status:'full',        occupied_beds:2, vacant_beds:0 },
    { id:5, block:2, block_name:'Block B', room_number:'B102', floor:1, room_type:'single',    capacity:1, status:'full',        occupied_beds:1, vacant_beds:0 },
    { id:6, block:2, block_name:'Block B', room_number:'B201', floor:2, room_type:'double',    capacity:2, status:'available',   occupied_beds:0, vacant_beds:2 },
    { id:7, block:3, block_name:'Block C', room_number:'C101', floor:1, room_type:'dormitory', capacity:6, status:'available',   occupied_beds:4, vacant_beds:2 },
    { id:8, block:3, block_name:'Block C', room_number:'C201', floor:2, room_type:'triple',    capacity:3, status:'maintenance', occupied_beds:0, vacant_beds:3 },
  ]},
  '/rooms/stats/': { total_rooms:8, available:3, full:4, maintenance:1, blocks:[
    { block:'Block A', total:3, occupied:2, available:1 },
    { block:'Block B', total:3, occupied:2, available:1 },
    { block:'Block C', total:2, occupied:0, available:2 },
  ]},
  '/rooms/allocations/': { results: [
    { id:1, student:1, student_name:'Arjun Ravi', student_hostel_id:'EH20260001', room:1, room_number:'A101', block_name:'Block A', bed_number:'B1', is_active:true, allocated_date:'2025-06-01' },
    { id:2, student:3, student_name:'Muthu P',    student_hostel_id:'EH20260003', room:2, room_number:'A102', block_name:'Block A', bed_number:'B2', is_active:true, allocated_date:'2025-06-01' },
    { id:3, student:5, student_name:'Senthil K',  student_hostel_id:'EH20260005', room:4, room_number:'B101', block_name:'Block B', bed_number:'B1', is_active:true, allocated_date:'2025-06-02' },
  ]},
  '/fees/': { results: [
    { id:1, student:1, student_name:'Arjun Ravi',  student_hostel_id:'EH20260001', academic_year:'2025-26', semester:1, amount:'18000.00', discount:'0.00',    fine:'0.00',   net_amount:'18000.00', amount_paid:'18000.00', balance:'0.00',     due_date:'2025-12-31', status:'paid',    created_at:'2025-06-01T00:00:00Z' },
    { id:2, student:2, student_name:'Karthik S',   student_hostel_id:'EH20260002', academic_year:'2025-26', semester:1, amount:'18000.00', discount:'0.00',    fine:'500.00', net_amount:'18500.00', amount_paid:'0.00',     balance:'18500.00', due_date:'2025-12-31', status:'pending', created_at:'2025-06-01T00:00:00Z' },
    { id:3, student:3, student_name:'Muthu P',     student_hostel_id:'EH20260003', academic_year:'2025-26', semester:1, amount:'18000.00', discount:'3000.00', fine:'0.00',   net_amount:'15000.00', amount_paid:'15000.00', balance:'0.00',     due_date:'2025-12-31', status:'paid',    created_at:'2025-06-01T00:00:00Z' },
    { id:4, student:4, student_name:'Rajkumar V',  student_hostel_id:'EH20260004', academic_year:'2025-26', semester:1, amount:'18000.00', discount:'0.00',    fine:'0.00',   net_amount:'18000.00', amount_paid:'9000.00',  balance:'9000.00',  due_date:'2025-12-31', status:'partial', created_at:'2025-06-01T00:00:00Z' },
    { id:5, student:5, student_name:'Senthil K',   student_hostel_id:'EH20260005', academic_year:'2025-26', semester:1, amount:'18000.00', discount:'0.00',    fine:'0.00',   net_amount:'18000.00', amount_paid:'0.00',     balance:'18000.00', due_date:'2025-12-31', status:'pending', created_at:'2025-06-01T00:00:00Z' },
  ]},
  '/fees/my/': [
    { id:1, academic_year:'2025-26', semester:1, amount:'18000.00', discount:'0.00', fine:'0.00', net_amount:'18000.00', amount_paid:'18000.00', balance:'0.00',     due_date:'2025-12-31', status:'paid' },
    { id:6, academic_year:'2025-26', semester:2, amount:'18000.00', discount:'0.00', fine:'0.00', net_amount:'18000.00', amount_paid:'5000.00',  balance:'13000.00', due_date:'2026-05-31', status:'partial' },
  ],
  '/fees/summary/': { total_billed:90000, total_collected:47000, pending_count:3, collection_percent:52.2 },
  '/fees/reductions/': { results: [
    { id:1, student:2, student_name:'Karthik S',  student_hostel_id:'EH20260002', hostel_fee:2, requested_reduction:'5000.00', reason:'BC/MBC scholarship certificate holder',      status:'pending',  created_at:'2026-05-01T00:00:00Z' },
    { id:2, student:4, student_name:'Rajkumar V', student_hostel_id:'EH20260004', hostel_fee:4, requested_reduction:'3000.00', reason:'Annual family income below 2.5 lakhs',       status:'approved', created_at:'2026-04-15T00:00:00Z', review_notes:'Approved after document verification.' },
  ]},
  '/mess/menu/': { results: [
    { id:1,  day:'Monday',    meal:'breakfast', items:'Idli, Sambar, Coconut Chutney, Tea' },
    { id:2,  day:'Monday',    meal:'lunch',     items:'Rice, Sambar, Rasam, Kootu, Papad, Pickle' },
    { id:3,  day:'Monday',    meal:'snacks',    items:'Sundal, Tea / Coffee' },
    { id:4,  day:'Monday',    meal:'dinner',    items:'Chapati, Dal, Sabzi, Curd Rice' },
    { id:5,  day:'Tuesday',   meal:'breakfast', items:'Pongal, Vada, Chutney, Coffee' },
    { id:6,  day:'Tuesday',   meal:'lunch',     items:'Rice, Poriyal, Sambar, Butter Milk' },
    { id:7,  day:'Tuesday',   meal:'snacks',    items:'Bajji, Tea' },
    { id:8,  day:'Tuesday',   meal:'dinner',    items:'Parotta, Chicken Curry / Paneer Curry' },
    { id:9,  day:'Wednesday', meal:'breakfast', items:'Dosa, Sambar, Chutney, Tea' },
    { id:10, day:'Wednesday', meal:'lunch',     items:'Rice, Egg Curry / Veg Curry, Rasam, Papad' },
    { id:11, day:'Wednesday', meal:'snacks',    items:'Murukku, Tea / Coffee' },
    { id:12, day:'Wednesday', meal:'dinner',    items:'Fried Rice, Gobi Manchurian, Soup' },
    { id:13, day:'Thursday',  meal:'breakfast', items:'Upma, Chutney, Boiled Egg, Coffee' },
    { id:14, day:'Thursday',  meal:'lunch',     items:'Rice, Sambar, Rasam, Appalam, Pickle' },
    { id:15, day:'Thursday',  meal:'snacks',    items:'Peanut Chaat, Tea' },
    { id:16, day:'Thursday',  meal:'dinner',    items:'Chapati, Palak Dal, Rice, Curd' },
    { id:17, day:'Friday',    meal:'breakfast', items:'Idiyappam, Coconut Milk, Banana, Tea' },
    { id:18, day:'Friday',    meal:'lunch',     items:'Special Friday Biryani, Raita, Boiled Egg' },
    { id:19, day:'Friday',    meal:'snacks',    items:'Sweet Pongal, Coffee' },
    { id:20, day:'Friday',    meal:'dinner',    items:'Dosa, Onion Chutney, Sambar' },
    { id:21, day:'Saturday',  meal:'breakfast', items:'Poori, Channa Masala, Tea' },
    { id:22, day:'Saturday',  meal:'lunch',     items:'Rice, Mixed Veg Curry, Sambar, Butter Milk' },
    { id:23, day:'Saturday',  meal:'snacks',    items:'Samosa, Tea / Juice' },
    { id:24, day:'Saturday',  meal:'dinner',    items:'Noodles / Fried Rice, Manchurian' },
    { id:25, day:'Sunday',    meal:'breakfast', items:'Idli, Vada, Sambar, Chutney, Coffee' },
    { id:26, day:'Sunday',    meal:'lunch',     items:'Special Sunday Meals — Rice, Dal, Sambar, Rasam, Dessert' },
    { id:27, day:'Sunday',    meal:'snacks',    items:'Ice Cream / Kesari, Tea' },
    { id:28, day:'Sunday',    meal:'dinner',    items:'Chapati, Paneer Butter Masala, Dal Makhani' },
  ]},
  '/mess/bills/': { results: [
    { id:1, month:4, year:2026, total_days:28, amount_per_day:'150.00', total_amount:'4200.00', amount_paid:'4200.00', balance:0,    status:'paid' },
    { id:2, month:5, year:2026, total_days:10, amount_per_day:'150.00', total_amount:'1500.00', amount_paid:'0.00',    balance:1500, status:'pending' },
  ]},
  '/complaints/': { results: [
    { id:1, student:1, student_name:'Arjun Ravi',  student_hostel_id:'EH20260001', category:'water',       subject:'No hot water in Block A bathroom',      description:'Hot water not available since 3 days. Please fix urgently.',              status:'pending',     created_at:'2026-05-08T08:00:00Z', resolution_notes:'' },
    { id:2, student:2, student_name:'Karthik S',   student_hostel_id:'EH20260002', category:'electricity', subject:'Fan not working in room A102',           description:'Ceiling fan stopped working. Room is too hot.',                          status:'in_progress', created_at:'2026-05-07T10:00:00Z', resolution_notes:'' },
    { id:3, student:3, student_name:'Muthu P',     student_hostel_id:'EH20260003', category:'food',        subject:'Food quality issue — dinner on Tuesday', description:'Tuesday dinner chapati was undercooked.',                                 status:'solved',      created_at:'2026-05-06T19:00:00Z', resolution_notes:'Mess committee informed. Menu quality improved.' },
    { id:4, student:4, student_name:'Rajkumar V',  student_hostel_id:'EH20260004', category:'internet',    subject:'Wi-Fi very slow in Block B',             description:'Internet speed is very slow after 8 PM in Block B rooms.',               status:'pending',     created_at:'2026-05-05T21:00:00Z', resolution_notes:'' },
    { id:5, student:5, student_name:'Senthil K',   student_hostel_id:'EH20260005', category:'cleaning',    subject:'Common bathroom not cleaned',            description:'Block B common bathroom not cleaned properly for 2 days.',               status:'in_progress', created_at:'2026-05-04T07:00:00Z', resolution_notes:'' },
  ]},
  '/complaints/my/': [
    { id:1, category:'water', subject:'No hot water in Block A bathroom', description:'Hot water not available since 3 days.', status:'pending',  created_at:'2026-05-08T08:00:00Z', resolution_notes:'' },
    { id:3, category:'food',  subject:'Food quality issue — dinner',      description:'Tuesday dinner chapati was undercooked.', status:'solved', created_at:'2026-05-06T19:00:00Z', resolution_notes:'Mess committee informed. Quality improved.' },
  ],
  '/notices/': { results: [
    { id:1, title:'Fee Payment Last Date — 15th May 2026',   content:'All students must pay their semester hostel fee before 15th May 2026. Late payment will attract a fine of ₹500 per week.',                                                     notice_type:'fee',       target:'all',     posted_by:'Supervisor', is_active:true, created_at:'2026-05-07T09:00:00Z' },
    { id:2, title:'Water Supply Maintenance — 10th May',     content:'Water supply will be temporarily stopped on 10th May 2026 from 8:00 AM to 10:00 AM for pipeline maintenance. Store water accordingly.',                                       notice_type:'emergency', target:'all',     posted_by:'Warden',     is_active:true, created_at:'2026-05-06T15:00:00Z' },
    { id:3, title:'New Mess Menu Effective June 2026',       content:'An updated mess menu with improved nutritional value will be implemented from June 2026. Feedback from students is welcome via the portal.',                                   notice_type:'mess',      target:'all',     posted_by:'Supervisor', is_active:true, created_at:'2026-05-05T11:00:00Z' },
    { id:4, title:'Leave Application Rules Reminder',        content:'Students must apply for leave at least 24 hours in advance through the hostel portal. Emergency leaves require parent phone verification.',                                    notice_type:'general',   target:'all',     posted_by:'Warden',     is_active:true, created_at:'2026-05-04T10:00:00Z' },
    { id:5, title:'Wi-Fi Maintenance — Block A — 12th May', content:'Wi-Fi network maintenance in Block A on 12th May 2026 from 6:00 PM to 8:00 PM. Plan your work accordingly.',                                                                  notice_type:'general',   target:'block_a', posted_by:'Supervisor', is_active:true, created_at:'2026-05-03T14:00:00Z' },
  ]},
  '/leave/': { results: [
    { id:1, student:1, student_name:'Arjun Ravi', student_hostel_id:'EH20260001', leave_type:'vacation',  from_date:'2026-05-15', to_date:'2026-05-20', days:6,  reason:'Summer vacation — going home to Coimbatore', destination:'Coimbatore', status:'pending',  created_at:'2026-05-09T09:00:00Z' },
    { id:2, student:2, student_name:'Karthik S',  student_hostel_id:'EH20260002', leave_type:'emergency', from_date:'2026-05-10', to_date:'2026-05-11', days:2,  reason:'Family emergency — father hospitalised',     destination:'Salem',      status:'approved', created_at:'2026-05-09T07:00:00Z', review_notes:'Approved. Get well soon.' },
    { id:3, student:3, student_name:'Muthu P',    student_hostel_id:'EH20260003', leave_type:'day',       from_date:'2026-05-10', to_date:'2026-05-10', days:1,  reason:'Doctor appointment',                         destination:'Coimbatore', status:'pending',  created_at:'2026-05-09T08:30:00Z' },
    { id:4, student:5, student_name:'Senthil K',  student_hostel_id:'EH20260005', leave_type:'vacation',  from_date:'2026-05-20', to_date:'2026-06-01', days:13, reason:'Summer vacation',                            destination:'Chennai',    status:'rejected', created_at:'2026-05-08T10:00:00Z', review_notes:'Too long — max 10 days for this period.' },
  ]},
  '/leave/my/': [
    { id:1, leave_type:'vacation', from_date:'2026-05-15', to_date:'2026-05-20', days:6, reason:'Summer vacation — going home', destination:'Coimbatore', status:'pending',  created_at:'2026-05-09T09:00:00Z' },
    { id:4, leave_type:'day',      from_date:'2026-04-22', to_date:'2026-04-22', days:1, reason:'Personal work',               destination:'Coimbatore', status:'approved', created_at:'2026-04-21T10:00:00Z', review_notes:'Approved.' },
  ],
  '/nodue/': { results: [
    { id:1, student:8, student_name:'Praveen A', student_hostel_id:'EH20260008', certificate_number:'NDC20261847', hostel_fee_cleared:true, mess_fee_cleared:true, damages_cleared:true, fine_cleared:true, overall_status:'cleared', verified_by:'Supervisor', created_at:'2026-05-05T00:00:00Z' },
  ]},
  '/nodue/my/': [],
};

const isDemoToken = () => { const t = localStorage.getItem('access_token'); return t && t.startsWith('demo-token-'); };
const mockResp = (data) => ({ data, status:200, headers:{}, config:{} });

const _get   = api.get.bind(api);
const _post  = api.post.bind(api);
const _patch = api.patch.bind(api);
const _del   = api.delete.bind(api);

const mockLookup = (url) => {
  if (MOCK[url]) return MOCK[url];
  const noQ = url.split('?')[0];
  if (MOCK[noQ]) return MOCK[noQ];
  const withSlash = noQ.endsWith('/') ? noQ : noQ + '/';
  if (MOCK[withSlash]) return MOCK[withSlash];
  const stripped = noQ.replace(/\/\d+\/$/, '/').replace(/\/\d+$/, '/');
  if (MOCK[stripped]) return MOCK[stripped];
  return { results: [], count: 0 };
};

api.get = async (url, cfg) => {
  if (isDemoToken()) return mockResp(mockLookup(url));
  try { return await _get(url, cfg); }
  catch(e) { return mockResp(mockLookup(url)); }
};
api.post = async (url, data, cfg) => {
  if (isDemoToken()) return mockResp({ id: Date.now(), ...data, created_at: new Date().toISOString(), status: data.status || 'pending' });
  try { return await _post(url, data, cfg); }
  catch(e) { throw e; }
};
api.patch = async (url, data, cfg) => {
  if (isDemoToken()) return mockResp({ ...data });
  return _patch(url, data, cfg);
};
api.delete = async (url, cfg) => {
  if (isDemoToken()) return mockResp({});
  return _del(url, cfg);
};

export default api;

// Inject new mock endpoints for new features
Object.assign(MOCK, {
  '/employees/': { results: [
    { id:1, emp_id:'EMP20260001', name:'Murugan K',    phone:'9900001111', role:'cooking',      role_display:'Cooking Staff',      shift:'morning',   shift_display:'Morning (6AM–2PM)',  salary:'12000.00', status:'active',  is_deleted:false, joining_date:'2024-01-01' },
    { id:2, emp_id:'EMP20260002', name:'Selvam R',     phone:'9900002222', role:'mess_worker',  role_display:'Mess Worker',         shift:'morning',   shift_display:'Morning (6AM–2PM)',  salary:'10000.00', status:'active',  is_deleted:false, joining_date:'2024-01-01' },
    { id:3, emp_id:'EMP20260003', name:'Kavitha D',    phone:'9900003333', role:'housekeeping', role_display:'Housekeeping',        shift:'afternoon', shift_display:'Afternoon (2PM–10PM)',salary:'10000.00', status:'active',  is_deleted:false, joining_date:'2024-02-01' },
    { id:4, emp_id:'EMP20260004', name:'Rajan M',      phone:'9900004444', role:'security',     role_display:'Security',            shift:'night',     shift_display:'Night (10PM–6AM)',   salary:'13000.00', status:'active',  is_deleted:false, joining_date:'2024-01-15' },
    { id:5, emp_id:'EMP20260005', name:'Priya S',      phone:'9900005555', role:'bathroom',     role_display:'Bathroom Cleaning',   shift:'morning',   shift_display:'Morning (6AM–2PM)',  salary:'9000.00',  status:'active',  is_deleted:false, joining_date:'2024-03-01' },
    { id:6, emp_id:'EMP20260006', name:'Anbu T',       phone:'9900006666', role:'maintenance',  role_display:'Maintenance',         shift:'full',      shift_display:'Full Day',           salary:'14000.00', status:'active',  is_deleted:false, joining_date:'2023-12-01' },
    { id:7, emp_id:'EMP20260007', name:'Sundaram V',   phone:'9900007777', role:'cooking',      role_display:'Cooking Staff',       shift:'afternoon', shift_display:'Afternoon (2PM–10PM)',salary:'12000.00', status:'inactive',is_deleted:true,  joining_date:'2023-10-01' },
  ]},
  '/employees/attendance/summary/': [
    { employee_id:1, name:'Murugan K',  emp_id:'EMP20260001', present:22, absent:2, half_day:0, on_leave:0 },
    { employee_id:2, name:'Selvam R',   emp_id:'EMP20260002', present:20, absent:3, half_day:1, on_leave:0 },
    { employee_id:3, name:'Kavitha D',  emp_id:'EMP20260003', present:24, absent:0, half_day:0, on_leave:0 },
    { employee_id:4, name:'Rajan M',    emp_id:'EMP20260004', present:21, absent:1, half_day:2, on_leave:0 },
  ],
  '/attendance/students/': { results: [] },
  '/attendance/students/summary/': [],
  '/attendance/warden-status/': { results: [
    { id:1, warden_name:'Dr. Rajesh Kumar', warden_username:'warden', status:'available', status_display:'Available in Hostel', message:'Office hours: 9AM–5PM', updated_at: new Date().toISOString() }
  ]},
  '/inventory/items/': { results: [
    { id:1,  name:'Rice (Raw)',        category:'rice',       unit:'kg',       current_stock:'120.00', minimum_stock:'50',  price_per_unit:'45.00',  is_low_stock:false, is_deleted:false },
    { id:2,  name:'Toor Dal',         category:'groceries',  unit:'kg',       current_stock:'18.00',  minimum_stock:'20',  price_per_unit:'110.00', is_low_stock:true,  is_deleted:false },
    { id:3,  name:'Sunflower Oil',    category:'oil',        unit:'litre',    current_stock:'35.00',  minimum_stock:'10',  price_per_unit:'130.00', is_low_stock:false, is_deleted:false },
    { id:4,  name:'Milk',             category:'milk',       unit:'litre',    current_stock:'8.00',   minimum_stock:'10',  price_per_unit:'55.00',  is_low_stock:true,  is_deleted:false },
    { id:5,  name:'Potatoes',         category:'vegetables', unit:'kg',       current_stock:'25.00',  minimum_stock:'15',  price_per_unit:'30.00',  is_low_stock:false, is_deleted:false },
    { id:6,  name:'Onions',           category:'vegetables', unit:'kg',       current_stock:'40.00',  minimum_stock:'20',  price_per_unit:'25.00',  is_low_stock:false, is_deleted:false },
    { id:7,  name:'Tomatoes',         category:'vegetables', unit:'kg',       current_stock:'10.00',  minimum_stock:'10',  price_per_unit:'40.00',  is_low_stock:true,  is_deleted:false },
    { id:8,  name:'Gas Cylinder',     category:'gas',        unit:'cylinder', current_stock:'4.00',   minimum_stock:'2',   price_per_unit:'950.00', is_low_stock:false, is_deleted:false },
    { id:9,  name:'Detergent Powder', category:'cleaning',   unit:'kg',       current_stock:'6.00',   minimum_stock:'5',   price_per_unit:'90.00',  is_low_stock:false, is_deleted:false },
    { id:10, name:'Water Cans (20L)', category:'water',      unit:'can',      current_stock:'12.00',  minimum_stock:'10',  price_per_unit:'50.00',  is_low_stock:false, is_deleted:false },
  ]},
  '/inventory/transactions/': { results: [
    { id:1, item:1, item_name:'Rice (Raw)',     item_unit:'kg',   item_category:'Rice & Grains', transaction_type:'purchase',  quantity:'50', unit_price:'45',  total_amount:'2250', transaction_date:'2026-05-08', recorded_by:'Supervisor', type_display:'Purchase (In)' },
    { id:2, item:2, item_name:'Toor Dal',       item_unit:'kg',   item_category:'Groceries',     transaction_type:'usage',     quantity:'5',  unit_price:'110', total_amount:'550',  transaction_date:'2026-05-07', recorded_by:'Supervisor', type_display:'Usage (Out)'  },
    { id:3, item:4, item_name:'Milk',           item_unit:'litre',item_category:'Milk & Dairy',  transaction_type:'purchase',  quantity:'20', unit_price:'55',  total_amount:'1100', transaction_date:'2026-05-06', recorded_by:'Supervisor', type_display:'Purchase (In)' },
    { id:4, item:7, item_name:'Tomatoes',       item_unit:'kg',   item_category:'Vegetables',    transaction_type:'wastage',   quantity:'2',  unit_price:'40',  total_amount:'80',   transaction_date:'2026-05-05', recorded_by:'Supervisor', type_display:'Wastage'       },
    { id:5, item:1, item_name:'Rice (Raw)',     item_unit:'kg',   item_category:'Rice & Grains', transaction_type:'usage',     quantity:'30', unit_price:'45',  total_amount:'1350', transaction_date:'2026-05-05', recorded_by:'Supervisor', type_display:'Usage (Out)'  },
  ]},
  '/inventory/suppliers/': { results: [
    { id:1, name:'Sri Murugan Traders',    phone:'9876501234', email:'smt@email.com', is_active:true, is_deleted:false },
    { id:2, name:'Coimbatore Fresh Vegs',  phone:'9876502345', email:'cfv@email.com', is_active:true, is_deleted:false },
    { id:3, name:'Tamil Gas Agency',       phone:'9876503456', email:'',              is_active:true, is_deleted:false },
  ]},
  '/inventory/low-stock/': [
    { id:2, name:'Toor Dal',   category:'groceries', unit:'kg',    current_stock:'18.00', minimum_stock:'20', is_low_stock:true },
    { id:4, name:'Milk',       category:'milk',      unit:'litre', current_stock:'8.00',  minimum_stock:'10', is_low_stock:true },
    { id:7, name:'Tomatoes',   category:'vegetables',unit:'kg',    current_stock:'10.00', minimum_stock:'10', is_low_stock:true },
  ],
  '/inventory/dashboard/': { total_items:10, low_stock_count:3, total_value:28450, recent_transactions:[] },
  '/mess-committee/': { results: [
    { id:1, name:'Mess Committee', academic_year:'2025-26', is_active:true, formed_date:'2025-06-01', active_member_count:3 }
  ]},
  '/mess-committee/members/': { results: [
    { id:1, committee:1, student:1, student_name:'Arjun Ravi',  student_hostel_id:'EH20260001', student_department:'Computer Science', student_year:2, role:'head',      role_display:'Head of Committee', is_deleted:false, joined_at:'2025-06-01T00:00:00Z' },
    { id:2, committee:1, student:3, student_name:'Muthu P',     student_hostel_id:'EH20260003', student_department:'Mechanical',       student_year:3, role:'secretary', role_display:'Secretary',         is_deleted:false, joined_at:'2025-06-01T00:00:00Z' },
    { id:3, committee:1, student:5, student_name:'Senthil K',   student_hostel_id:'EH20260005', student_department:'Mathematics',      student_year:2, role:'member',    role_display:'Member',            is_deleted:false, joined_at:'2025-06-02T00:00:00Z' },
  ]},
  '/mess-committee/members/my-status/': {
    is_member: true,
    memberships: [{ id:1, committee:1, role:'head', role_display:'Head of Committee', is_deleted:false }]
  },
  '/mess-committee/suggestions/': { results: [
    { id:1, member:1, member_name:'Arjun Ravi', title:'Improve breakfast variety', description:'We should add more variety in breakfast. Suggest adding one egg or banana daily.', status:'reviewed', supervisor_response:'Good suggestion. Will implement from June.', created_at:'2026-05-01T00:00:00Z' },
    { id:2, member:2, member_name:'Muthu P',    title:'Reduce oil in cooking',     description:'Food is too oily. Please reduce oil usage for health benefits.', status:'pending', supervisor_response:'', created_at:'2026-05-05T00:00:00Z' },
    { id:3, member:3, member_name:'Senthil K',  title:'Add fruits on Sundays',     description:'Request to add seasonal fruits on Sunday lunch.', status:'implemented', supervisor_response:'Implemented from this month!', created_at:'2026-04-20T00:00:00Z' },
  ]},
});
