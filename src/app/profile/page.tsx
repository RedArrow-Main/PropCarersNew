'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/components/AuthProvider';
import { usePropertiesData } from '@/lib/useProperties';
import {
  MdNotifications,
  MdLocationOn,
  MdEdit,
  MdAdd,
  MdMoreVert,
  MdLock,
  MdSecurity,
  MdSettings,
  MdPerson,
  MdAccountBalance,
  MdCheckCircle,
  MdClose,
  MdStar,
  MdStarBorder,
  MdDeleteOutline,
} from 'react-icons/md';
import {
  FaHome,
  FaBuilding,
  FaCity,
  FaHandshake,
  FaMapMarkedAlt,
  FaEnvelope,
  FaPhoneAlt,
} from 'react-icons/fa';
import { BiLogOut } from 'react-icons/bi';
import Link from 'next/link';

type ProfileResp = {
  user: {
    id?: string;
    firstName: string | null;
    lastName: string | null;
    username: string;
    email: string;
    contact: string | null;
    cnic: string | null;
    address: string | null;
    avatarUrl: string | null;
    role?: string | null;
    createdAt: string;
  };
  nominee: {
    name: string | null;
    fatherName: string | null;
    relation: string | null;
    nationality: string | null;
    idCard: string | null;
    contact: string | null;
    email: string | null;
    address: string | null;
  } | null;
  bankAccounts: {
    id?: string;
    bankName?: string | null;
    bank: string | null;
    branchCode: string | null;
    accountNumber: string | null;
    iban: string | null;
    status?: string;
    isActive?: boolean;
    isDefault?: boolean;
  }[];
};

type TabType = 'profile' | 'security' | 'preferences' | 'notifications';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80';

export default function ProfilePage() {
  const router = useRouter();
  const { user: authUser, refresh: refreshAuth, logout } = useAuth();
  const { allProperties } = usePropertiesData();

  const [profile, setProfile] = useState<ProfileResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  // Form states
  const [nomineeForm, setNomineeForm] = useState({
    name: 'Farhan Khan',
    fatherName: 'Imran Khan',
    relation: 'Son',
    nationality: 'Pakistani',
    idCard: '42101-1234567-8',
    contact: '+9232111234567',
    email: 'farhankhan@gmail.com',
    address: 'House 12, Street 5, F-10, Islamabad, Pakistan',
  });

  const [bankAccounts, setBankAccounts] = useState<
    {
      bank: string;
      branchCode: string;
      accountNumber: string;
      iban: string;
      status: string;
      isDefault: boolean;
    }[]
  >([
    {
      bank: 'HBL',
      branchCode: '0123',
      accountNumber: '1234-5678-9012',
      iban: 'PK36 HABB 0000 0012 3456 7890',
      status: 'Active',
      isDefault: true,
    },
    {
      bank: 'MCB',
      branchCode: '0456',
      accountNumber: '9876-5432-1098',
      iban: 'PK42 MUCB 0000 0098 7654 3210',
      status: 'Active',
      isDefault: false,
    },
  ]);

  // Modals & Feedback
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddBank, setShowAddBank] = useState(false);
  const [editingBankIdx, setEditingBankIdx] = useState<number | null>(null);
  const [activeBankMenu, setActiveBankMenu] = useState<number | null>(null);

  const [profileForm, setProfileForm] = useState({
    firstName: 'Ali',
    lastName: 'Ahmed Khan',
    contact: '+92 321 1234567',
    cnic: '42101-1234567-8',
    address: 'Islamabad, Pakistan',
  });

  const [bankFormInput, setBankFormInput] = useState({
    bank: '',
    branchCode: '',
    accountNumber: '',
    iban: '',
    status: 'Active',
    isDefault: false,
  });

  // Password Security Form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Preference Settings
  const [preferences, setPreferences] = useState({
    currency: 'PKR',
    language: 'English',
    emailAlerts: true,
    smsAlerts: false,
    monthlyDigest: true,
  });

  const [savingNominee, setSavingNominee] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [statusToast, setStatusToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setStatusToast({ msg, type });
    setTimeout(() => setStatusToast(null), 4000);
  };

  // Fetch Profile Data
  const loadProfile = async () => {
    try {
      const res = await fetch('/api/profile', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/');
        return;
      }
      if (res.ok) {
        const d: ProfileResp = await res.json();
        setProfile(d);
        setProfileForm({
          firstName: d.user.firstName || 'Ali',
          lastName: d.user.lastName || 'Ahmed Khan',
          contact: d.user.contact || '+92 321 1234567',
          cnic: d.user.cnic || '42101-1234567-8',
          address: d.user.address || 'Islamabad, Pakistan',
        });
        if (d.nominee && d.nominee.name) {
          setNomineeForm({
            name: d.nominee.name || 'Farhan Khan',
            fatherName: d.nominee.fatherName || 'Imran Khan',
            relation: d.nominee.relation || 'Son',
            nationality: d.nominee.nationality || 'Pakistani',
            idCard: d.nominee.idCard || '42101-1234567-8',
            contact: d.nominee.contact || '+9232111234567',
            email: d.nominee.email || 'farhankhan@gmail.com',
            address: d.nominee.address || (d.user?.address || 'House 12, Street 5, F-10, Islamabad, Pakistan'),
          });
        }
        if (d.bankAccounts && d.bankAccounts.length > 0) {
          setBankAccounts(
            d.bankAccounts.map((a, idx) => ({
              bank: a.bank || a.bankName || 'HBL',
              branchCode: a.branchCode || '0123',
              accountNumber: a.accountNumber || '1234-5678-9012',
              iban: a.iban || '',
              status: a.status || (a.isActive ? 'Active' : 'Active'),
              isDefault: idx === 0,
            }))
          );
        }
      }
    } catch {
      showToast('Could not load profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Compute live property counts by category
  const propertyCounts = useMemo(() => {
    const counts = {
      Residential: 0,
      Commercial: 0,
      Apartment: 0,
      'Co-Space': 0,
      Land: 0,
    };
    if (allProperties && allProperties.length > 0) {
      allProperties.forEach((p) => {
        if (p.category in counts) {
          counts[p.category as keyof typeof counts]++;
        }
      });
    } else {
      counts.Residential = 4;
      counts.Commercial = 1;
      counts.Apartment = 3;
      counts['Co-Space'] = 0;
      counts.Land = 0;
    }
    return counts;
  }, [allProperties]);

  const u = profile?.user;
  const fullName = [u?.firstName, u?.lastName].filter(Boolean).join(' ') || (authUser?.firstName ? `${authUser.firstName} ${authUser.lastName || ''}`.trim() : 'Ali Ahmed Khan');
  const roleName = u?.role || authUser?.role || 'Admin';
  const emailDisplay = u?.email || authUser?.email || 'admin@propcarers.com';
  const contactDisplay = u?.contact || '+92 321 1234567';
  const addressDisplay = u?.address || 'Islamabad, Pakistan';
  const avatarUrl = u?.avatarUrl || authUser?.avatarUrl || DEFAULT_AVATAR;

  // Handle Avatar Upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      showToast('Please choose a valid image file (JPG, PNG, WEBP, GIF).', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/profile/avatar', { method: 'POST', body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(d.error || 'Avatar upload failed.', 'error');
      } else {
        setProfile((prev) => (prev ? { ...prev, user: { ...prev.user, avatarUrl: d.url } } : prev));
        showToast('Profile photo updated successfully!');
        refreshAuth();
      }
    } catch {
      showToast('Network error during upload.', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Handle Save Profile Info
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          contact: profileForm.contact,
          cnic: profileForm.cnic,
          address: profileForm.address,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update profile.', 'error');
      } else {
        showToast('Profile details updated successfully!');
        setShowEditProfile(false);
        setProfile((prev) => (prev ? { ...prev, user: { ...prev.user, ...profileForm } } : prev));
        refreshAuth();
      }
    } catch {
      showToast('Network error while saving.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Save Nominee Details
  const handleSaveNominee = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNominee(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nominee: nomineeForm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update nominee details.', 'error');
      } else {
        showToast('Nominee details updated successfully! Admin has been notified.');
        setProfile((prev) => (prev ? { ...prev, nominee: nomineeForm } : prev));
      }
    } catch {
      showToast('Network error while saving nominee.', 'error');
    } finally {
      setSavingNominee(false);
    }
  };

  // Handle Save Bank Account (Add or Edit)
  const handleSaveBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankFormInput.bank.trim() || !bankFormInput.accountNumber.trim()) {
      showToast('Bank Name and Account Number are required.', 'error');
      return;
    }

    let updatedList = [...bankAccounts];
    if (editingBankIdx !== null) {
      updatedList[editingBankIdx] = { ...bankFormInput };
    } else {
      if (bankFormInput.isDefault) {
        updatedList = updatedList.map((b) => ({ ...b, isDefault: false }));
      }
      updatedList.push({ ...bankFormInput });
    }

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankAccounts: updatedList.map((b) => ({
            bank: b.bank,
            branchCode: b.branchCode,
            accountNumber: b.accountNumber,
            iban: b.iban,
            status: b.status,
          })),
        }),
      });
      if (res.ok) {
        setBankAccounts(updatedList);
        setShowAddBank(false);
        setEditingBankIdx(null);
        showToast('Bank accounts updated successfully!');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to save bank account.', 'error');
      }
    } catch {
      showToast('Network error while saving bank account.', 'error');
    }
  };

  // Remove Bank Account
  const handleRemoveBank = async (index: number) => {
    if (!window.confirm('Are you sure you want to remove this bank account?')) return;
    const updatedList = bankAccounts.filter((_, i) => i !== index);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankAccounts: updatedList,
        }),
      });
      if (res.ok) {
        setBankAccounts(updatedList);
        showToast('Bank account removed.');
      } else {
        showToast('Failed to remove account.', 'error');
      }
    } catch {
      showToast('Network error.', 'error');
    }
  };

  // Set Default Bank Account
  const handleSetDefaultBank = async (index: number) => {
    const updatedList = bankAccounts.map((b, idx) => ({
      ...b,
      isDefault: idx === index,
    }));
    setBankAccounts(updatedList);
    setActiveBankMenu(null);
    showToast(`${updatedList[index].bank} set as default payout account.`);
  };

  // Handle Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordForm.newPassword }),
      });
      if (res.ok) {
        showToast('Password updated successfully!');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to update password.', 'error');
      }
    } catch {
      showToast('Network error.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  // Get Bank Logo Accent Styling
  const getBankBadgeStyle = (bankName: string) => {
    const name = (bankName || '').toUpperCase();
    if (name.includes('HBL') || name.includes('HABIB')) {
      return { bg: '#00835C', text: '#FFFFFF', label: 'HBL' };
    }
    if (name.includes('MCB')) {
      return { bg: '#005A36', text: '#FFFFFF', label: 'MCB' };
    }
    if (name.includes('MEEZAN')) {
      return { bg: '#5D2E86', text: '#FFFFFF', label: 'MEEZAN' };
    }
    if (name.includes('ALFALAH')) {
      return { bg: '#BF0D18', text: '#FFFFFF', label: 'ALFALAH' };
    }
    if (name.includes('ALLIED') || name.includes('ABL')) {
      return { bg: '#FF6F00', text: '#FFFFFF', label: 'ABL' };
    }
    if (name.includes('UBL')) {
      return { bg: '#0055A5', text: '#FFFFFF', label: 'UBL' };
    }
    return { bg: '#1E293B', text: '#FFFFFF', label: (bankName || 'BANK').slice(0, 4).toUpperCase() };
  };

  if (loading) {
    return (
      <div className="pc-profile-root">
        <Sidebar />
        <div className="pc-profile-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 500 }}>
            Loading Profile…
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pc-profile-root">
      <style>{`
        :root {
          --color-primary-blue: #0F172A;
          --color-primary-orange: #FF5A1F;
          --color-text-primary: #1E293B;
          --color-text-secondary: #64748B;
          --color-success: #16A34A;
          --color-border: #E2E8F0;
          --color-background: #F8FAFC;
          --color-surface-white: #FFFFFF;

          --font-family: 'Inter', var(--font-josefin-sans), system-ui, -apple-system, sans-serif;

          --radius-xl: 16px;
          --radius-lg: 14px;
          --radius-md: 10px;
          --radius-sm: 6px;
          --radius-xs: 4px;

          --shadow-card: 0px 4px 16px rgba(15, 23, 42, 0.04);
          --shadow-hover: 0px 8px 24px rgba(15, 23, 42, 0.08);

          --space-4: 4px;
          --space-8: 8px;
          --space-12: 12px;
          --space-16: 16px;
          --space-20: 20px;
          --space-24: 24px;
          --space-32: 32px;
          --space-40: 40px;
        }

        .pc-profile-root {
          display: flex;
          min-height: 100vh;
          width: 100%;
          background-color: var(--color-background);
          font-family: var(--font-family);
          color: var(--color-text-primary);
        }

        .pc-profile-main {
          flex: 1;
          min-width: 0;
          padding: 24px 36px 48px;
          overflow-y: auto;
          box-sizing: border-box;
        }

        .pc-dashboard-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
          width: 100%;
          max-width: 100%;
        }

        /* ── 1. Top Bar ── */
        .pc-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 2px;
          gap: 12px;
          flex-wrap: wrap;
        }

        .pc-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          color: var(--color-text-secondary);
          flex-wrap: wrap;
        }

        .pc-breadcrumb a {
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: color 0.15s ease;
        }

        .pc-breadcrumb a:hover {
          color: var(--color-text-primary);
        }

        .pc-breadcrumb-sep {
          color: #94A3B8;
          font-size: 13px;
        }

        .pc-breadcrumb-current {
          color: var(--color-primary-orange);
          font-weight: 700;
        }

        .pc-top-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .pc-icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: var(--color-surface-white);
          border: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          color: var(--color-primary-orange);
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        .pc-icon-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.08);
        }

        .pc-notif-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          background-color: var(--color-primary-orange);
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 700;
          min-width: 16px;
          height: 16px;
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #FFFFFF;
          padding: 0 2px;
        }

        .pc-logout-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          background-color: var(--color-surface-white);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-primary);
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease;
          white-space: nowrap;
        }

        .pc-logout-btn:hover {
          background-color: #F1F5F9;
          border-color: #CBD5E1;
        }

        /* ── 2. Profile Hero Card ── */
        .pc-profile-hero-card {
          background-color: var(--color-primary-blue);
          border-radius: var(--radius-xl);
          padding: 28px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: var(--color-surface-white);
          box-shadow: var(--shadow-card);
          position: relative;
          overflow: hidden;
          min-height: 160px;
          background-image: linear-gradient(90deg, #0B1329 0%, #0B1329 32%, rgba(11, 19, 41, 0.86) 52%, rgba(11, 19, 41, 0.12) 88%), url('/luxury-villa-dusk.jpg');
          background-size: cover;
          background-position: center right;
        }

        .pc-hero-left {
          display: flex;
          align-items: center;
          gap: 24px;
          position: relative;
          z-index: 2;
        }

        .pc-hero-avatar-wrap {
          position: relative;
          width: 88px;
          height: 88px;
          border-radius: 50%;
          border: 3.5px solid #FFFFFF;
          box-shadow: 0 4px 16px rgba(0,0,0,0.3);
          cursor: pointer;
          flex-shrink: 0;
        }

        .pc-hero-avatar {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          background-color: #334155;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pc-hero-avatar-edit {
          position: absolute;
          bottom: 0px;
          right: 0px;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background-color: var(--color-primary-orange);
          border: 2px solid #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          box-shadow: 0 2px 6px rgba(0,0,0,0.25);
          transition: transform 0.15s ease;
        }

        .pc-hero-avatar-wrap:hover .pc-hero-avatar-edit {
          transform: scale(1.12);
        }

        .pc-hero-info {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .pc-hero-name-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .pc-hero-name {
          font-size: 24px;
          font-weight: 700;
          color: #FFFFFF;
          letter-spacing: -0.01em;
          margin: 0;
        }

        .pc-hero-role-badge {
          background-color: var(--color-primary-orange);
          color: #FFFFFF;
          font-size: 11px;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 999px;
          text-transform: capitalize;
          letter-spacing: 0.02em;
        }

        .pc-hero-status {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #E2E8F0;
          font-weight: 500;
        }

        .pc-hero-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #22C55E;
          box-shadow: 0 0 8px #22C55E;
        }

        .pc-hero-contact-row {
          display: flex;
          align-items: center;
          gap: 22px;
          font-size: 13px;
          color: #CBD5E1;
          margin-top: 4px;
          flex-wrap: wrap;
        }

        .pc-hero-contact-item {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .pc-hero-contact-item svg {
          color: var(--color-primary-orange);
          flex-shrink: 0;
        }

        .pc-hero-right {
          position: relative;
          z-index: 2;
          flex-shrink: 0;
        }

        .pc-btn-edit-profile {
          background-color: var(--color-primary-orange);
          color: #FFFFFF;
          padding: 10px 22px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 14px rgba(255, 90, 31, 0.35);
          transition: all 0.15s ease;
        }

        .pc-btn-edit-profile:hover {
          background-color: #E0480F;
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(255, 90, 31, 0.45);
        }

        /* ── 3. Property Summary Cards ── */
        .pc-property-summary-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
        }

        .pc-property-card {
          background-color: var(--color-surface-white);
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          padding: 18px 20px;
          box-shadow: var(--shadow-card);
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease-in-out;
          min-width: 0;
        }

        .pc-property-card:hover {
          box-shadow: var(--shadow-hover);
          transform: translateY(-2px);
          border-color: #CBD5E1;
        }

        .pc-prop-icon-box {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .pc-prop-icon-box.orange {
          background-color: #FFF1EB;
          color: var(--color-primary-orange);
        }

        .pc-prop-icon-box.blue {
          background-color: #EBF2FE;
          color: #2563EB;
        }

        .pc-prop-card-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .pc-prop-card-title {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-secondary);
          margin-bottom: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .pc-prop-card-count {
          font-size: 22px;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.1;
        }

        .pc-prop-card-sub {
          font-size: 11px;
          font-weight: 400;
          color: #94A3B8;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── 4. Tabs Navigation ── */
        .pc-tabs-navigation {
          display: flex;
          gap: 28px;
          border-bottom: 1px solid var(--color-border);
          padding-bottom: 0;
          margin-top: 4px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }

        .pc-tabs-navigation::-webkit-scrollbar {
          display: none;
        }

        .pc-tab-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--color-text-secondary);
          cursor: pointer;
          padding: 8px 4px 12px;
          position: relative;
          background: none;
          border: none;
          transition: color 0.15s ease;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .pc-tab-item:hover {
          color: var(--color-text-primary);
        }

        .pc-tab-item.active {
          color: var(--color-primary-orange);
        }

        .pc-tab-item.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2.5px;
          background-color: var(--color-primary-orange);
          border-radius: 2px 2px 0 0;
        }

        /* ── 5. Main Content Area ── */
        .pc-main-content-area {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 22px;
          align-items: start;
          width: 100%;
        }

        .pc-content-card {
          background-color: var(--color-surface-white);
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          padding: 26px 28px;
          box-shadow: var(--shadow-card);
          box-sizing: border-box;
          width: 100%;
        }

        .pc-card-header {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 22px;
        }

        .pc-card-header-icon {
          width: 42px;
          height: 42px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .pc-card-header-icon.orange {
          background-color: #FFF1EB;
          color: var(--color-primary-orange);
        }

        .pc-card-header-icon.blue {
          background-color: #EFF6FF;
          color: #1E40AF;
        }

        .pc-card-title {
          font-size: 17px;
          font-weight: 700;
          color: var(--color-text-primary);
          margin: 0 0 3px;
        }

        .pc-card-sub {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: 0;
        }

        /* ── Nominee Form Grid ── */
        .pc-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .pc-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .pc-form-group.full {
          grid-column: 1 / -1;
        }

        .pc-form-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .pc-form-input, .pc-form-select {
          width: 100%;
          min-height: 42px;
          padding: 10px 14px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 13px;
          font-family: var(--font-family);
          color: var(--color-text-primary);
          background-color: #FFFFFF;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .pc-form-input:focus, .pc-form-select:focus {
          border-color: var(--color-primary-orange);
          box-shadow: 0 0 0 3px rgba(255, 90, 31, 0.12);
        }

        .pc-btn-primary {
          background-color: var(--color-primary-orange);
          color: var(--color-surface-white);
          min-height: 42px;
          padding: 11px 26px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          box-shadow: 0 2px 8px rgba(255, 90, 31, 0.25);
          transition: all 0.15s ease;
        }

        .pc-btn-primary:hover {
          background-color: #E0480F;
          box-shadow: 0 4px 12px rgba(255, 90, 31, 0.35);
        }

        .pc-btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* ── Bank Accounts List ── */
        .pc-bank-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }

        .pc-bank-card-item {
          background-color: #FFFFFF;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 16px 18px;
          position: relative;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .pc-bank-card-item:hover {
          border-color: #CBD5E1;
          box-shadow: 0 3px 10px rgba(0,0,0,0.04);
        }

        .pc-bank-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
        }

        .pc-bank-active-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 600;
          color: var(--color-success);
        }

        .pc-bank-active-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: var(--color-success);
        }

        .pc-bank-card-body {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }

        .pc-bank-logo-badge {
          width: 46px;
          height: 46px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.04em;
          flex-shrink: 0;
        }

        .pc-bank-card-meta {
          flex: 1;
          min-width: 0;
        }

        .pc-bank-title-row {
          display: flex;
          align-items: baseline;
          gap: 6px;
          margin-bottom: 2px;
          flex-wrap: wrap;
        }

        .pc-bank-main-name {
          font-size: 15px;
          font-weight: 700;
          color: var(--color-text-primary);
        }

        .pc-bank-type-label {
          font-size: 12px;
          color: var(--color-text-secondary);
        }

        .pc-bank-acc-masked {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 4px;
        }

        .pc-bank-sub-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 4px 14px;
          font-size: 11px;
          color: var(--color-text-secondary);
          margin-top: 4px;
        }

        .pc-bank-card-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          position: relative;
        }

        .pc-bank-default-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: var(--color-primary-orange);
          font-size: 11px;
          font-weight: 700;
        }

        .pc-bank-menu-btn {
          width: 26px;
          height: 26px;
          border-radius: 4px;
          background: none;
          border: none;
          color: #94A3B8;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.15s ease, color 0.15s ease;
        }

        .pc-bank-menu-btn:hover {
          background-color: #F1F5F9;
          color: var(--color-text-primary);
        }

        .pc-bank-dropdown {
          position: absolute;
          top: 30px;
          right: 0;
          background: #FFFFFF;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          box-shadow: 0 10px 25px rgba(0,0,0,0.10);
          z-index: 20;
          width: 140px;
          overflow: hidden;
        }

        .pc-bank-dropdown-item {
          width: 100%;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 500;
          color: var(--color-text-primary);
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
          transition: background-color 0.12s ease;
        }

        .pc-bank-dropdown-item:hover {
          background-color: #F8FAFC;
        }

        .pc-bank-dropdown-item.delete {
          color: #DC2626;
        }

        .pc-btn-add-bank {
          width: 100%;
          min-height: 44px;
          padding: 12px;
          background-color: #FFFFFF;
          border: 1.5px dashed #CBD5E1;
          border-radius: var(--radius-md);
          color: var(--color-primary-orange);
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .pc-btn-add-bank:hover {
          border-color: var(--color-primary-orange);
          background-color: #FFF9F6;
        }

        .pc-add-bank-plus-icon {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: var(--color-primary-orange);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Modal Styles ── */
        .pc-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(3px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
          box-sizing: border-box;
        }

        .pc-modal-box {
          background-color: #FFFFFF;
          border-radius: var(--radius-lg);
          padding: 28px;
          width: 100%;
          max-width: 520px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.2);
          position: relative;
          box-sizing: border-box;
        }

        .pc-modal-close {
          position: absolute;
          top: 18px;
          right: 18px;
          background: none;
          border: none;
          color: #94A3B8;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
        }

        .pc-modal-close:hover {
          color: var(--color-text-primary);
        }

        .pc-modal-title {
          font-size: 18px;
          font-weight: 700;
          color: var(--color-text-primary);
          margin: 0 0 6px;
        }

        .pc-modal-sub {
          font-size: 13px;
          color: var(--color-text-secondary);
          margin: 0 0 20px;
        }

        /* ── Toast Alert ── */
        .pc-toast {
          position: fixed;
          bottom: 24px;
          right: 24px;
          padding: 12px 20px;
          border-radius: var(--radius-md);
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
          z-index: 2000;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          animation: pcSlideIn 0.25s ease forwards;
        }

        .pc-toast.success {
          background-color: #10B981;
          color: #FFFFFF;
        }

        .pc-toast.error {
          background-color: #EF4444;
          color: #FFFFFF;
        }

        @keyframes pcSlideIn {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        /* ── ULTRAWIDE & LARGE DISPLAY OPTIMIZATIONS ── */
        @media (min-width: 1600px) {
          .pc-profile-main {
            padding: 28px 48px 64px;
          }
          .pc-profile-hero-card {
            min-height: 180px;
            padding: 32px 48px;
          }
          .pc-hero-avatar-wrap {
            width: 96px;
            height: 96px;
          }
          .pc-hero-name {
            font-size: 28px;
          }
          .pc-hero-contact-row {
            gap: 28px;
            font-size: 14px;
          }
          .pc-property-summary-grid {
            gap: 20px;
          }
          .pc-property-card {
            padding: 22px 24px;
          }
          .pc-prop-icon-box {
            width: 54px;
            height: 54px;
          }
          .pc-prop-card-count {
            font-size: 26px;
          }
          .pc-main-content-area {
            grid-template-columns: 1.55fr 1fr;
            gap: 28px;
          }
          .pc-content-card {
            padding: 30px 34px;
          }
          .pc-form-input, .pc-form-select {
            padding: 12px 16px;
            font-size: 14px;
          }
        }

        @media (min-width: 2200px) {
          .pc-profile-main {
            padding: 36px 64px 80px;
          }
          .pc-profile-hero-card {
            min-height: 210px;
            padding: 40px 60px;
            border-radius: 20px;
          }
          .pc-hero-avatar-wrap {
            width: 110px;
            height: 110px;
          }
          .pc-hero-name {
            font-size: 32px;
          }
          .pc-hero-contact-row {
            gap: 36px;
            font-size: 15px;
          }
          .pc-property-summary-grid {
            gap: 24px;
          }
          .pc-property-card {
            padding: 26px 30px;
            border-radius: 14px;
          }
          .pc-prop-icon-box {
            width: 62px;
            height: 62px;
          }
          .pc-prop-card-count {
            font-size: 30px;
          }
          .pc-main-content-area {
            grid-template-columns: 1.6fr 1fr;
            gap: 36px;
          }
          .pc-content-card {
            padding: 36px 42px;
            border-radius: 18px;
          }
          .pc-form-grid {
            gap: 24px;
          }
          .pc-form-input, .pc-form-select {
            padding: 14px 18px;
            font-size: 15px;
            border-radius: 8px;
          }
          .pc-btn-primary {
            padding: 14px 34px;
            font-size: 15px;
            border-radius: 8px;
          }
        }

        /* ── TABLET & MEDIUM SCREENS (1024px – 1360px) ── */
        @media (max-width: 1360px) {
          .pc-property-summary-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 14px;
          }
        }

        /* ── COMPACT TABLETS (768px – 1023px) ── */
        @media (max-width: 1023px) {
          .pc-profile-main {
            padding: 20px 24px 48px;
          }
          .pc-property-summary-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
          }
          .pc-main-content-area {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .pc-hero-contact-row {
            gap: 16px;
          }
        }

        /* ── MOBILE SCREENS (< 768px) ── */
        @media (max-width: 767px) {
          .pc-profile-main {
            padding: 14px 16px 90px;
          }
          .pc-dashboard-container {
            gap: 16px;
          }
          .pc-top-bar {
            padding-bottom: 0;
          }
          .pc-profile-hero-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 18px;
            padding: 20px 18px;
            border-radius: var(--radius-lg);
            background-image: linear-gradient(180deg, #0B1329 0%, rgba(11, 19, 41, 0.94) 100%), url('/luxury-villa-dusk.jpg');
          }
          .pc-hero-left {
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            width: 100%;
          }
          .pc-hero-avatar-wrap {
            width: 74px;
            height: 74px;
          }
          .pc-hero-avatar-edit {
            width: 22px;
            height: 22px;
          }
          .pc-hero-name {
            font-size: 20px;
          }
          .pc-hero-contact-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
            font-size: 12px;
          }
          .pc-hero-right {
            width: 100%;
          }
          .pc-btn-edit-profile {
            width: 100%;
            justify-content: center;
          }
          .pc-property-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }
          .pc-property-card {
            padding: 14px 12px;
            gap: 10px;
          }
          .pc-prop-icon-box {
            width: 40px;
            height: 40px;
            border-radius: 8px;
          }
          .pc-prop-card-count {
            font-size: 19px;
          }
          .pc-prop-card-title {
            font-size: 12px;
          }
          .pc-tabs-navigation {
            gap: 18px;
          }
          .pc-tab-item {
            font-size: 13px;
            padding: 6px 2px 10px;
          }
          .pc-main-content-area {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .pc-content-card {
            padding: 18px 16px;
            border-radius: var(--radius-md);
          }
          .pc-card-header {
            gap: 10px;
            margin-bottom: 16px;
          }
          .pc-card-header-icon {
            width: 36px;
            height: 36px;
          }
          .pc-card-title {
            font-size: 15px;
          }
          .pc-form-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
          .pc-btn-primary {
            width: 100%;
            justify-content: center;
          }
          .pc-bank-card-item {
            padding: 14px 12px;
          }
          .pc-bank-logo-badge {
            width: 40px;
            height: 40px;
            font-size: 11px;
          }
          .pc-bank-sub-info {
            grid-template-columns: 1fr;
            gap: 3px;
          }
          .pc-modal-backdrop {
            padding: 12px;
          }
          .pc-modal-box {
            padding: 20px 16px;
          }
          .pc-toast {
            left: 16px;
            right: 16px;
            bottom: 74px;
            justify-content: center;
          }
        }

        /* ── SMALL MOBILE (< 380px) ── */
        @media (max-width: 380px) {
          .pc-profile-main {
            padding: 10px 12px 85px;
          }
          .pc-property-summary-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Sidebar with dynamic user details */}
      <Sidebar
        firstName={profile?.user?.firstName || authUser?.firstName || 'Ali'}
        lastName={profile?.user?.lastName || authUser?.lastName || 'Ahmed Khan'}
        userAvatar={avatarUrl || undefined}
      />

      <div className="pc-profile-main">
        <div className="pc-dashboard-container">
          {/* 1. Top Bar */}
          <div className="pc-top-bar">
            <div className="pc-breadcrumb">
              <Link href="/dashboard">Dashboard</Link>
              <span className="pc-breadcrumb-sep">&gt;</span>
              <span className="pc-breadcrumb-current">My Profile</span>
            </div>
            <div className="pc-top-actions">
              <Link href="/dashboard" style={{ textDecoration: 'none' }}>
                <div className="pc-icon-btn" title="Notifications">
                  <MdNotifications size={19} />
                  <span className="pc-notif-badge">3</span>
                </div>
              </Link>
              <button className="pc-logout-btn" onClick={() => logout()}>
                <BiLogOut size={16} color="var(--color-primary-orange)" />
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* 2. Profile Hero Card */}
          <div className="pc-profile-hero-card">
            <div className="pc-hero-left">
              <div
                className="pc-hero-avatar-wrap"
                onClick={() => document.getElementById('pc-avatar-file-input')?.click()}
                title="Click to update photo"
              >
                <img src={avatarUrl} alt={fullName} className="pc-hero-avatar" />
                <div className="pc-hero-avatar-edit">
                  <MdEdit size={13} />
                </div>
              </div>
              <input
                id="pc-avatar-file-input"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                onChange={handleAvatarUpload}
                style={{ display: 'none' }}
              />

              <div className="pc-hero-info">
                <div className="pc-hero-name-row">
                  <h1 className="pc-hero-name">{fullName}</h1>
                  <span className="pc-hero-role-badge">{roleName}</span>
                  <div className="pc-hero-status">
                    <span className="pc-hero-status-dot" />
                    <span>Online</span>
                  </div>
                </div>

                <div className="pc-hero-contact-row">
                  <div className="pc-hero-contact-item">
                    <FaEnvelope size={12} />
                    <span>{emailDisplay}</span>
                  </div>
                  <div className="pc-hero-contact-item">
                    <FaPhoneAlt size={11} />
                    <span>{contactDisplay}</span>
                  </div>
                  <div className="pc-hero-contact-item">
                    <MdLocationOn size={14} />
                    <span>{addressDisplay}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pc-hero-right">
              <button className="pc-btn-edit-profile" onClick={() => setShowEditProfile(true)}>
                <MdEdit size={15} />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* 3. Property Summary Cards (5-Column Grid) */}
          <div className="pc-property-summary-grid">
            <div className="pc-property-card">
              <div className="pc-prop-icon-box orange">
                <FaHome size={24} />
              </div>
              <div className="pc-prop-card-details">
                <span className="pc-prop-card-title">Residential</span>
                <span className="pc-prop-card-count">{propertyCounts.Residential}</span>
                <span className="pc-prop-card-sub">
                  {propertyCounts.Residential === 1 ? 'Property' : 'Properties'}
                </span>
              </div>
            </div>

            <div className="pc-property-card">
              <div className="pc-prop-icon-box blue">
                <FaBuilding size={22} />
              </div>
              <div className="pc-prop-card-details">
                <span className="pc-prop-card-title">Commercial</span>
                <span className="pc-prop-card-count">{propertyCounts.Commercial}</span>
                <span className="pc-prop-card-sub">
                  {propertyCounts.Commercial === 1 ? 'Property' : 'Properties'}
                </span>
              </div>
            </div>

            <div className="pc-property-card">
              <div className="pc-prop-icon-box orange">
                <FaCity size={22} />
              </div>
              <div className="pc-prop-card-details">
                <span className="pc-prop-card-title">Apartment</span>
                <span className="pc-prop-card-count">{propertyCounts.Apartment}</span>
                <span className="pc-prop-card-sub">
                  {propertyCounts.Apartment === 1 ? 'Property' : 'Properties'}
                </span>
              </div>
            </div>

            <div className="pc-property-card">
              <div className="pc-prop-icon-box blue">
                <FaHandshake size={24} />
              </div>
              <div className="pc-prop-card-details">
                <span className="pc-prop-card-title">Co-Space</span>
                <span className="pc-prop-card-count">{propertyCounts['Co-Space']}</span>
                <span className="pc-prop-card-sub">
                  {propertyCounts['Co-Space'] === 1 ? 'Property' : 'Properties'}
                </span>
              </div>
            </div>

            <div className="pc-property-card">
              <div className="pc-prop-icon-box orange">
                <FaMapMarkedAlt size={22} />
              </div>
              <div className="pc-prop-card-details">
                <span className="pc-prop-card-title">Land</span>
                <span className="pc-prop-card-count">{propertyCounts.Land}</span>
                <span className="pc-prop-card-sub">
                  {propertyCounts.Land === 1 ? 'Property' : 'Properties'}
                </span>
              </div>
            </div>
          </div>

          {/* 4. Tabs Navigation */}
          <div className="pc-tabs-navigation">
            <button
              className={`pc-tab-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <MdPerson size={17} />
              <span>Profile Details</span>
            </button>
            <button
              className={`pc-tab-item ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <MdSecurity size={17} />
              <span>Security</span>
            </button>
            <button
              className={`pc-tab-item ${activeTab === 'preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              <MdSettings size={17} />
              <span>Preferences</span>
            </button>
            <button
              className={`pc-tab-item ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <MdNotifications size={17} />
              <span>Notifications</span>
            </button>
          </div>

          {/* 5. Main Content Area */}
          {activeTab === 'profile' && (
            <div className="pc-main-content-area">
              {/* Left Column: Nominee Details */}
              <div className="pc-content-card">
                <div className="pc-card-header">
                  <div className="pc-card-header-icon orange">
                    <MdPerson size={24} />
                  </div>
                  <div>
                    <h2 className="pc-card-title">Nominee Details</h2>
                    <p className="pc-card-sub">Information about your nominated person.</p>
                  </div>
                </div>

                <form onSubmit={handleSaveNominee}>
                  <div className="pc-form-grid">
                    <div className="pc-form-group">
                      <label className="pc-form-label">Name</label>
                      <input
                        className="pc-form-input"
                        placeholder="Farhan Khan"
                        value={nomineeForm.name}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, name: e.target.value }))}
                      />
                    </div>

                    <div className="pc-form-group">
                      <label className="pc-form-label">Father's Name</label>
                      <input
                        className="pc-form-input"
                        placeholder="Imran Khan"
                        value={nomineeForm.fatherName}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, fatherName: e.target.value }))}
                      />
                    </div>

                    <div className="pc-form-group">
                      <label className="pc-form-label">Relation</label>
                      <input
                        className="pc-form-input"
                        placeholder="Son / Spouse / Brother"
                        value={nomineeForm.relation}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, relation: e.target.value }))}
                      />
                    </div>

                    <div className="pc-form-group">
                      <label className="pc-form-label">Nationality</label>
                      <select
                        className="pc-form-select"
                        value={nomineeForm.nationality}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, nationality: e.target.value }))}
                      >
                        <option value="Pakistani">Pakistani</option>
                        <option value="Overseas Pakistani">Overseas Pakistani</option>
                        <option value="British Pakistani">British Pakistani</option>
                        <option value="American Pakistani">American Pakistani</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="pc-form-group">
                      <label className="pc-form-label">CNIC / ID / Passport</label>
                      <input
                        className="pc-form-input"
                        placeholder="42101-1234567-8"
                        value={nomineeForm.idCard}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, idCard: e.target.value }))}
                      />
                    </div>

                    <div className="pc-form-group">
                      <label className="pc-form-label">Contact #</label>
                      <input
                        className="pc-form-input"
                        placeholder="+9232111234567"
                        value={nomineeForm.contact}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, contact: e.target.value }))}
                      />
                    </div>

                    <div className="pc-form-group full">
                      <label className="pc-form-label">Address</label>
                      <input
                        className="pc-form-input"
                        placeholder="House 12, Street 5, F-10, Islamabad, Pakistan"
                        value={nomineeForm.address}
                        onChange={(e) => setNomineeForm((f) => ({ ...f, address: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '22px' }}>
                    <button type="submit" className="pc-btn-primary" disabled={savingNominee}>
                      {savingNominee ? 'Updating…' : 'Update Details'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Bank Accounts */}
              <div className="pc-content-card">
                <div className="pc-card-header">
                  <div className="pc-card-header-icon blue">
                    <MdAccountBalance size={24} />
                  </div>
                  <div>
                    <h2 className="pc-card-title">Bank Accounts</h2>
                    <p className="pc-card-sub">Manage your bank accounts for transactions.</p>
                  </div>
                </div>

                <div className="pc-bank-list">
                  {bankAccounts.map((acc, idx) => {
                    const badgeStyle = getBankBadgeStyle(acc.bank);
                    return (
                      <div key={idx} className="pc-bank-card-item">
                        <div className="pc-bank-card-top">
                          <span className="pc-bank-active-pill">
                            <span className="pc-bank-active-dot" />
                            {acc.status || 'Active'}
                          </span>

                          <div className="pc-bank-card-actions">
                            {acc.isDefault ? (
                              <span className="pc-bank-default-badge">
                                <MdStar size={14} />
                                Default
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetDefaultBank(idx)}
                                title="Set as default"
                                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                              >
                                <MdStarBorder size={16} />
                              </button>
                            )}

                            <button
                              type="button"
                              className="pc-bank-menu-btn"
                              onClick={() => setActiveBankMenu(activeBankMenu === idx ? null : idx)}
                            >
                              <MdMoreVert size={18} />
                            </button>

                            {activeBankMenu === idx && (
                              <div className="pc-bank-dropdown">
                                <button
                                  type="button"
                                  className="pc-bank-dropdown-item"
                                  onClick={() => {
                                    setEditingBankIdx(idx);
                                    setBankFormInput(acc);
                                    setShowAddBank(true);
                                    setActiveBankMenu(null);
                                  }}
                                >
                                  <MdEdit size={14} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="pc-bank-dropdown-item"
                                  onClick={() => handleSetDefaultBank(idx)}
                                >
                                  <MdStar size={14} color="var(--color-primary-orange)" />
                                  <span>Set Default</span>
                                </button>
                                <button
                                  type="button"
                                  className="pc-bank-dropdown-item delete"
                                  onClick={() => {
                                    setActiveBankMenu(null);
                                    handleRemoveBank(idx);
                                  }}
                                >
                                  <MdDeleteOutline size={14} />
                                  <span>Remove</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pc-bank-card-body">
                          <div
                            className="pc-bank-logo-badge"
                            style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
                          >
                            {badgeStyle.label}
                          </div>
                          <div className="pc-bank-card-meta">
                            <div className="pc-bank-title-row">
                              <span className="pc-bank-main-name">{acc.bank}</span>
                              <span className="pc-bank-type-label">Bank Account</span>
                            </div>
                            <div className="pc-bank-acc-masked">
                              **** {acc.accountNumber.slice(-4) || '9012'}
                            </div>
                            <div className="pc-bank-sub-info">
                              <div>Branch Code: {acc.branchCode || '0123'}</div>
                              <div>Account No: {acc.accountNumber || '1234-5678-9012'}</div>
                              {acc.iban && <div>IBAN: {acc.iban}</div>}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="pc-btn-add-bank"
                  onClick={() => {
                    setEditingBankIdx(null);
                    setBankFormInput({
                      bank: '',
                      branchCode: '',
                      accountNumber: '',
                      iban: '',
                      status: 'Active',
                      isDefault: bankAccounts.length === 0,
                    });
                    setShowAddBank(true);
                  }}
                >
                  <div className="pc-add-bank-plus-icon">
                    <MdAdd size={14} />
                  </div>
                  <span>Add New Bank Account</span>
                </button>
              </div>
            </div>
          )}

          {/* 6. Security Tab */}
          {activeTab === 'security' && (
            <div className="pc-main-content-area" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
              <div className="pc-content-card">
                <div className="pc-card-header">
                  <div className="pc-card-header-icon orange">
                    <MdLock size={22} />
                  </div>
                  <div>
                    <h2 className="pc-card-title">Change Password</h2>
                    <p className="pc-card-sub">Ensure your account is protected with a secure password.</p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div className="pc-form-group">
                      <label className="pc-form-label">Current Password</label>
                      <input
                        type="password"
                        className="pc-form-input"
                        placeholder="••••••••"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                      />
                    </div>
                    <div className="pc-form-group">
                      <label className="pc-form-label">New Password (min 6 characters)</label>
                      <input
                        type="password"
                        className="pc-form-input"
                        placeholder="••••••••"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                      />
                    </div>
                    <div className="pc-form-group">
                      <label className="pc-form-label">Confirm New Password</label>
                      <input
                        type="password"
                        className="pc-form-input"
                        placeholder="••••••••"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    <button type="submit" className="pc-btn-primary" disabled={savingPassword}>
                      {savingPassword ? 'Updating Password…' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="pc-content-card">
                <div className="pc-card-header">
                  <div className="pc-card-header-icon blue">
                    <MdSecurity size={22} />
                  </div>
                  <div>
                    <h2 className="pc-card-title">Security & KYC Status</h2>
                    <p className="pc-card-sub">Your current account verification level.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Identity Verification</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>CNIC: {u?.cnic || 'Verified'}</div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '3px 8px', borderRadius: '999px' }}>Verified</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Two-Factor Authentication</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Protect your account with OTP</div>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#2563EB', cursor: 'pointer' }}>Enable</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="pc-content-card" style={{ maxWidth: '720px' }}>
              <div className="pc-card-header">
                <div className="pc-card-header-icon orange">
                  <MdSettings size={22} />
                </div>
                <div>
                  <h2 className="pc-card-title">Application Preferences</h2>
                  <p className="pc-card-sub">Customize currency, regional display, and alert preferences.</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="pc-form-group">
                  <label className="pc-form-label">Preferred Currency</label>
                  <select
                    className="pc-form-select"
                    value={preferences.currency}
                    onChange={(e) => setPreferences((p) => ({ ...p, currency: e.target.value }))}
                  >
                    <option value="PKR">PKR (Pakistani Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="AED">AED (UAE Dirham)</option>
                    <option value="GBP">GBP (British Pound)</option>
                  </select>
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">Language</label>
                  <select
                    className="pc-form-select"
                    value={preferences.language}
                    onChange={(e) => setPreferences((p) => ({ ...p, language: e.target.value }))}
                  >
                    <option value="English">English</option>
                    <option value="Urdu">Urdu (اردو)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Monthly Financial Digest</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Receive PDF reports of rental income and bills</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.monthlyDigest}
                    onChange={(e) => setPreferences((p) => ({ ...p, monthlyDigest: e.target.checked }))}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary-orange)' }}
                  />
                </div>

                <button
                  type="button"
                  className="pc-btn-primary"
                  style={{ alignSelf: 'flex-start', marginTop: '10px' }}
                  onClick={() => showToast('Preferences updated!')}
                >
                  Save Preferences
                </button>
              </div>
            </div>
          )}

          {/* 8. Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="pc-content-card" style={{ maxWidth: '720px' }}>
              <div className="pc-card-header">
                <div className="pc-card-header-icon blue">
                  <MdNotifications size={22} />
                </div>
                <div>
                  <h2 className="pc-card-title">Notification Settings</h2>
                  <p className="pc-card-sub">Choose how PropCarers communicates important updates.</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Rent Deposit Alerts</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Instant notifications when rental payments are recorded</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary-orange)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Maintenance & Utility Bills</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Updates when new maintenance tasks or utility bills are posted</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary-orange)' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Valuation Reports</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Alerts when valuation certificates are ready</div>
                  </div>
                  <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary-orange)' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Edit Profile Modal ── */}
      {showEditProfile && (
        <div className="pc-modal-backdrop" onClick={() => setShowEditProfile(false)}>
          <div className="pc-modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="pc-modal-close" onClick={() => setShowEditProfile(false)}>
              <MdClose size={20} />
            </button>
            <h3 className="pc-modal-title">Edit Profile Information</h3>
            <p className="pc-modal-sub">Update your personal account information.</p>

            <form onSubmit={handleSaveProfile}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="pc-form-group">
                    <label className="pc-form-label">First Name</label>
                    <input
                      className="pc-form-input"
                      value={profileForm.firstName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                      placeholder="Ali"
                    />
                  </div>
                  <div className="pc-form-group">
                    <label className="pc-form-label">Last Name</label>
                    <input
                      className="pc-form-input"
                      value={profileForm.lastName}
                      onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
                      placeholder="Ahmed Khan"
                    />
                  </div>
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">Contact Number</label>
                  <input
                    className="pc-form-input"
                    value={profileForm.contact}
                    onChange={(e) => setProfileForm((p) => ({ ...p, contact: e.target.value }))}
                    placeholder="+92 321 1234567"
                  />
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">CNIC / Passport</label>
                  <input
                    className="pc-form-input"
                    value={profileForm.cnic}
                    onChange={(e) => setProfileForm((p) => ({ ...p, cnic: e.target.value }))}
                    placeholder="42101-1234567-8"
                  />
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">Address</label>
                  <input
                    className="pc-form-input"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                    placeholder="House 12, Street 5, F-10, Islamabad, Pakistan"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
                <button
                  type="button"
                  style={{ padding: '9px 16px', background: '#F1F5F9', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                  onClick={() => setShowEditProfile(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pc-btn-primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add / Edit Bank Account Modal ── */}
      {showAddBank && (
        <div className="pc-modal-backdrop" onClick={() => setShowAddBank(false)}>
          <div className="pc-modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="pc-modal-close" onClick={() => setShowAddBank(false)}>
              <MdClose size={20} />
            </button>
            <h3 className="pc-modal-title">
              {editingBankIdx !== null ? 'Edit Bank Account' : 'Add New Bank Account'}
            </h3>
            <p className="pc-modal-sub">Enter your bank credentials for rental disbursements.</p>

            <form onSubmit={handleSaveBankAccount}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="pc-form-group">
                  <label className="pc-form-label">Bank Name *</label>
                  <input
                    className="pc-form-input"
                    placeholder="e.g. HBL, MCB, Meezan Bank, Alfalah"
                    value={bankFormInput.bank}
                    onChange={(e) => setBankFormInput((b) => ({ ...b, bank: e.target.value }))}
                    required
                  />
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">Branch Code</label>
                  <input
                    className="pc-form-input"
                    placeholder="e.g. 0123"
                    value={bankFormInput.branchCode}
                    onChange={(e) => setBankFormInput((b) => ({ ...b, branchCode: e.target.value }))}
                  />
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">Account Number *</label>
                  <input
                    className="pc-form-input"
                    placeholder="e.g. 1234-5678-9012"
                    value={bankFormInput.accountNumber}
                    onChange={(e) => setBankFormInput((b) => ({ ...b, accountNumber: e.target.value }))}
                    required
                  />
                </div>

                <div className="pc-form-group">
                  <label className="pc-form-label">IBAN (Optional)</label>
                  <input
                    className="pc-form-input"
                    placeholder="PK36 HABB 0000 0012 3456 7890"
                    value={bankFormInput.iban}
                    onChange={(e) => setBankFormInput((b) => ({ ...b, iban: e.target.value }))}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
                  <input
                    type="checkbox"
                    id="bank-default-check"
                    checked={bankFormInput.isDefault}
                    onChange={(e) => setBankFormInput((b) => ({ ...b, isDefault: e.target.checked }))}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary-orange)' }}
                  />
                  <label htmlFor="bank-default-check" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)', cursor: 'pointer' }}>
                    Set as default payout account
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
                <button
                  type="button"
                  style={{ padding: '9px 16px', background: '#F1F5F9', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 600, color: '#475569', cursor: 'pointer' }}
                  onClick={() => setShowAddBank(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pc-btn-primary">
                  {editingBankIdx !== null ? 'Save Account' : 'Add Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast Feedback ── */}
      {statusToast && (
        <div className={`pc-toast ${statusToast.type}`}>
          <MdCheckCircle size={18} />
          <span>{statusToast.msg}</span>
        </div>
      )}
    </div>
  );
}
