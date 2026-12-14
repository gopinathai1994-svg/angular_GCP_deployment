import { Component, inject, signal, computed, effect } from '@angular/core'; // 👈 'effect' added
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth';
import { HttpClient } from '@angular/common/http';

export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  phone: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  joinDate: string;
}

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee.html',
  styleUrls: ['./employee.css']
})
export class EmployeeComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  // ===== RICH DUMMY DATA =====
  employees = signal<Employee[]>([
    { id: 1,  name: 'Dr. Arjun Kumar',  email: 'arjun.k@health.com',  department: 'Cardiology',  role: 'Doctor',   phone: '9876543210', status: 'Active',   joinDate: '2021-03-15' },
    { id: 2,  name: 'Priya Menon',      email: 'priya.m@health.com',  department: 'Neurology',   role: 'Nurse',    phone: '9876543211', status: 'Active',   joinDate: '2022-01-10' },
    { id: 3,  name: 'Rahul Sharma',     email: 'rahul.s@health.com',  department: 'IT',          role: 'Admin',    phone: '9876543212', status: 'Active',   joinDate: '2020-07-22' },
    { id: 4,  name: 'Dr. Sneha Reddy',  email: 'sneha.r@health.com',  department: 'Pediatrics',  role: 'Doctor',   phone: '9876543213', status: 'On Leave', joinDate: '2019-11-05' },
    { id: 5,  name: 'Vikram Singh',     email: 'vikram.s@health.com', department: 'Orthopedics', role: 'Surgeon',  phone: '9876543214', status: 'Active',   joinDate: '2023-02-18' },
    { id: 6,  name: 'Anitha Joseph',    email: 'anitha.j@health.com', department: 'Dermatology', role: 'Nurse',    phone: '9876543215', status: 'Inactive', joinDate: '2021-09-30' },
    { id: 7,  name: 'Dr. Karthik Rao',  email: 'karthik.r@health.com',department: 'Cardiology',  role: 'Doctor',   phone: '9876543216', status: 'Active',   joinDate: '2022-06-12' },
    { id: 8,  name: 'Meera Nair',       email: 'meera.n@health.com',  department: 'Radiology',   role: 'Technician',phone:'9876543217', status: 'Active',   joinDate: '2020-04-08' },
    { id: 9,  name: 'Sanjay Patel',     email: 'sanjay.p@health.com', department: 'IT',          role: 'Developer',phone: '9876543218', status: 'On Leave', joinDate: '2023-08-21' },
    { id: 10, name: 'Dr. Lakshmi Iyer', email: 'lakshmi.i@health.com',department: 'Neurology',   role: 'Doctor',   phone: '9876543219', status: 'Active',   joinDate: '2018-12-01' },
    { id: 11, name: 'Deepak Verma',     email: 'deepak.v@health.com', department: 'Pharmacy',    role: 'Pharmacist',phone:'9876543220', status: 'Active',   joinDate: '2022-10-14' },
    { id: 12, name: 'Kavya Krishnan',   email: 'kavya.k@health.com',  department: 'Pediatrics',  role: 'Nurse',    phone: '9876543221', status: 'Inactive', joinDate: '2021-05-25' }
  ]);

  departments = computed(() => [...new Set(this.employees().map(e => e.department))]);

  // ===== UI STATE =====
  searchTerm = signal('');
  filterDept = signal('All');
  sortColumn = signal<keyof Employee>('id');
  sortAsc = signal(true);
  page = signal(1);
  pageSize = 5;

  // ===== MODAL STATE =====
  modalOpen = signal(false);
  viewOpen = signal(false);
  confirmOpen = signal(false);
  editingId = signal<number | null>(null);
  selected = signal<Employee | null>(null);
  pendingDelete = signal<number | null>(null);
  toast = signal<{ type: string; msg: string } | null>(null);

  form: FormGroup = this.fb.group({
    name:       ['', [Validators.required, Validators.minLength(3)]],
    email:      ['', [Validators.required, Validators.email]],
    department: ['', Validators.required],
    role:       ['', Validators.required],
    phone:      ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    status:     ['Active', Validators.required],
    joinDate:   ['', Validators.required]
  });

  // ===== COMPUTED: search + filter + sort =====
  filtered = computed(() => {
    let list = [...this.employees()];
    const s = this.searchTerm().toLowerCase();
    if (s) {
      list = list.filter(e =>
        e.name.toLowerCase().includes(s) ||
        e.email.toLowerCase().includes(s) ||
        e.role.toLowerCase().includes(s) ||
        e.department.toLowerCase().includes(s)
      );
    }
    const d = this.filterDept();
    if (d !== 'All') list = list.filter(e => e.department === d);

    const col = this.sortColumn();
    const asc = this.sortAsc();
    list.sort((a, b) => {
      const va = a[col], vb = b[col];
      if (va < vb) return asc ? -1 : 1;
      if (va > vb) return asc ? 1 : -1;
      return 0;
    });
    return list;
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  paged = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  // ===== STATS =====
  stats = computed(() => {
    const all = this.employees();
    return {
      total: all.length,
      doctors: all.filter(e => e.role === 'Doctor').length,
      nurses: all.filter(e => e.role === 'Nurse').length,
      active: all.filter(e => e.status === 'Active').length
    };
  });

  // ✅ FIX: Use 'effect' instead of '.subscribe()' for Signals
  constructor(private http: HttpClient) {
    effect(() => {
      this.filtered(); // Track the signal changes
      this.page.set(1); // Reset to page 1 when data changes
    });
  }

  sortBy(col: keyof Employee) {
    if (this.sortColumn() === col) this.sortAsc.set(!this.sortAsc());
    else { this.sortColumn.set(col); this.sortAsc.set(true); }
  }

  initials(name: string) {
    return name.replace('Dr. ', '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  // ===== CRUD =====
  openAdd() {
    this.editingId.set(null);
    this.form.reset({ status: 'Active', joinDate: new Date().toISOString().slice(0, 10) });
    this.modalOpen.set(true);
  }

  openEdit(emp: Employee) {
    this.editingId.set(emp.id);
    this.form.patchValue(emp);
    this.modalOpen.set(true);
  }

  view(emp: Employee) { this.selected.set(emp); this.viewOpen.set(true); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value as Employee;
    if (this.editingId() === null) {
      const nextId = Math.max(0, ...this.employees().map(e => e.id)) + 1;
      this.employees.update(list => [{ ...v, id: nextId }, ...list]);
      this.showToast('success', `${v.name} added successfully!`);
    } else {
      this.employees.update(list => list.map(e => e.id === this.editingId() ? { ...e, ...v } : e));
      this.showToast('success', `${v.name} updated successfully!`);
    }
    this.modalOpen.set(false);
  }

  askDelete(id: number) { this.pendingDelete.set(id); this.confirmOpen.set(true); }

  confirmDelete() {
    const id = this.pendingDelete();
    this.employees.update(list => list.filter(e => e.id !== id));
    this.confirmOpen.set(false);
    this.showToast('danger', 'Employee deleted.');
  }

  closeModals() { this.modalOpen.set(false); this.viewOpen.set(false); this.confirmOpen.set(false); }

  showToast(type: string, msg: string) {
    this.toast.set({ type, msg });
    setTimeout(() => this.toast.set(null), 3000);
  }

  logout() { this.authService.logout(); }

  // ===== FILE UPLOAD HANDLER =====
  onFileUpload(event: any) {
  const file = event.target.files[0];
  
  if (file) {
    const originalFileName = file.name;
    const fileSizeKB = (file.size / 1024).toFixed(2);
    console.log(`அப்லோட் செய்யப்படும் ஃபைல்: ${originalFileName} (${fileSizeKB} KB)`);

    // 1. FormData ஆப்ஜெக்டை உருவாக்குதல்
    const formData = new FormData();
    
    // 2. 'file' என்ற பெயரில் உண்மையான ஃபைலை சேர்த்தல் (Backend-ல் இதைத்தான் எதிர்பார்க்கிறோம்)
    formData.append('file', file, originalFileName);

    // 3. Backend-க்கு அனுப்புதல் (Headers-ல் 'Content-Type' செட் செய்ய வேண்டாம், Angular தானாகவே சரி செய்துவிடும்)
    this.http.post('http://localhost:3000/employees/image', formData)
      .subscribe({
        next: (response: any) => {
          console.log('வெற்றி!', response);
          const uploadedUrl = response.url; 
          console.log('பதிவேற்றப்பட்ட படம் URL:', uploadedUrl);
          
          this.showToast('success', `📄 "${originalFileName}" (${fileSizeKB} KB) uploaded successfully!`);
          
          // Input-ஐ க்ளியர் செய்தல்
          event.target.value = ''; 
        },
        error: (error: any) => {
          console.error('தோல்வி!', error);
          this.showToast('error', 'அப்லோட் செய்வதில் பிழை உள்ளது');
        }
      });
  }
}
}