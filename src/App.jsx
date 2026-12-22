import React, { useState, useEffect, useMemo } from 'react';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import {
  LayoutDashboard,
  PawPrint,
  FileText,
  Settings,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit3,
  Printer,
  Copy,
  Check,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Stethoscope,
  IndianRupee,
  AlertCircle,
  Heart,
  X,
  CreditCard,
  Share2,
  CheckCircle2,
  Clock,
  Sparkles,
  Dog,
  Cat,
  Bird,
  Building2,
  QrCode,
  ShieldCheck,
  Download,
} from 'lucide-react';

// Utility to format currency in Indian Rupees (₹)
const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

// Utility to generate unique IDs
const generateId = (prefix = 'ID') => {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
};

// Initial Organization Settings
const DEFAULT_SETTINGS = {
  orgName: 'SAFAR Animal Rescue',
  tagline: 'Compassionate Rescue, Medical Care & Rehabilitation',
  address: 'Plot 14, Lane 6, Kothrud, Pune, Maharashtra 411038',
  phone: '+91 98230 45678',
  email: 'care@safaranimalrescue.org',
  upiId: 'safarrescue@okicici',
  regNumber: 'MH/PUNE/2023/004821',
  footerNote: 'Thank you for supporting stray and injured animals. All contributions help us save more lives.',
};

// Realistic Pre-loaded Sample Data (Pune / Nashik area)
const INITIAL_PETS = [
  {
    id: 'PET-101',
    name: 'Sheru',
    species: 'Dog',
    breed: 'Indie (Pariah)',
    rescueDate: '2026-12-10',
    location: 'FC Road, Near Fergusson College, Pune',
    condition: 'Mild hind-leg fracture from a road accident; dehydration and minor abrasions.',
    caretakerName: 'Rohan Deshmukh',
    caretakerPhone: '+91 98501 22341',
    status: 'Under Treatment',
    charges: [
      { id: 'CHG-1', date: '2026-12-10', category: 'Rescue/Transport Fee', description: 'Emergency ambulance pickup from FC Road to clinic', amount: 650 },
      { id: 'CHG-2', date: '2026-12-10', category: 'Vet Consultation', description: 'Initial trauma examination & X-Ray', amount: 1200 },
      { id: 'CHG-3', date: '2026-12-11', category: 'Surgery/Treatment', description: 'Splint casting & wound dressing', amount: 3500 },
      { id: 'CHG-4', date: '2026-12-12', category: 'Medication', description: 'Antibiotics, pain relief & IV fluids (5 days)', amount: 950 },
      { id: 'CHG-5', date: '2026-12-15', category: 'Boarding/Food', description: 'Recovery shelter & nutritious diet (6 days)', amount: 1200 },
    ],
  },
  {
    id: 'PET-102',
    name: 'Mithu',
    species: 'Cat',
    breed: 'Indian Billi (Calico)',
    rescueDate: '2026-12-04',
    location: 'College Road, Nashik',
    condition: 'Severe eye infection and malnourished kitten found near a storm drain.',
    caretakerName: 'Priya Kulkarni',
    caretakerPhone: '+91 97654 88120',
    status: 'Recovered',
    charges: [
      { id: 'CHG-6', date: '2026-12-04', category: 'Rescue/Transport Fee', description: 'Local rescue van pickup (College Road)', amount: 300 },
      { id: 'CHG-7', date: '2026-12-04', category: 'Vet Consultation', description: 'Ophthalmic checkup & deworming', amount: 500 },
      { id: 'CHG-8', date: '2026-12-05', category: 'Medication', description: 'Eye drops, supplements & flea treatment', amount: 650 },
      { id: 'CHG-9', date: '2026-12-12', category: 'Vaccination', description: 'Tricat primary vaccination dose', amount: 900 },
      { id: 'CHG-10', date: '2026-12-14', category: 'Boarding/Food', description: 'Kitten wet food & foster care (10 days)', amount: 1000 },
    ],
  },
  {
    id: 'PET-103',
    name: 'Kaveri',
    species: 'Bird',
    breed: 'Rock Pigeon',
    rescueDate: '2026-12-16',
    location: 'Baner Road, Near Balewadi High Street, Pune',
    condition: 'Wing entanglement caused by nylon manja (kite string).',
    caretakerName: 'Amit Joshi',
    caretakerPhone: '+91 99220 33419',
    status: 'Adopted',
    charges: [
      { id: 'CHG-11', date: '2026-12-16', category: 'Rescue/Transport Fee', description: 'Volunteer pickup from Baner', amount: 250 },
      { id: 'CHG-12', date: '2026-12-16', category: 'Surgery/Treatment', description: 'Manja removal & wing suturing', amount: 850 },
      { id: 'CHG-13', date: '2026-12-17', category: 'Medication', description: 'Antiseptic spray & avian recovery vitamins', amount: 350 },
    ],
  },
];

const INITIAL_INVOICES = [
  {
    id: 'INV-2026-001',
    invoiceNumber: 'INV-2026-001',
    petId: 'PET-101',
    date: '2026-12-16',
    discount: 500,
    paymentStatus: 'Pending',
    paymentMode: 'UPI',
    notes: 'Discount applied under Community Stray Support Fund.',
  },
  {
    id: 'INV-2026-002',
    invoiceNumber: 'INV-2026-002',
    petId: 'PET-102',
    date: '2026-12-15',
    discount: 0,
    paymentStatus: 'Paid',
    paymentMode: 'UPI',
    notes: 'Received with thanks from Priya Kulkarni.',
  },
  {
    id: 'INV-2026-003',
    invoiceNumber: 'INV-2026-003',
    petId: 'PET-103',
    date: '2026-12-18',
    discount: 200,
    paymentStatus: 'Partial',
    paymentMode: 'Cash',
    notes: 'Balance pending at release/adoption.',
  },
];

const CHARGE_CATEGORIES = [
  'Rescue/Transport Fee',
  'Vet Consultation',
  'Vaccination',
  'Surgery/Treatment',
  'Medication',
  'Boarding/Food',
  'Diagnostic/X-Ray',
  'Other',
];

const STATUS_OPTIONS = ['Rescued', 'Under Treatment', 'Recovered', 'Adopted'];
const SPECIES_OPTIONS = ['Dog', 'Cat', 'Bird', 'Other'];

const STATUS_STYLES = {
  Rescued: 'bg-sky-100 text-sky-800 border-sky-200',
  'Under Treatment': 'bg-amber-100 text-amber-800 border-amber-200',
  Recovered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Adopted: 'bg-violet-100 text-violet-800 border-violet-200',
};

const PAYMENT_STYLES = {
  Paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pending: 'bg-rose-100 text-rose-800 border-rose-200',
  Partial: 'bg-amber-100 text-amber-800 border-amber-200',
};

const SpeciesIcon = ({ species, className = 'w-5 h-5' }) => {
  switch (species) {
    case 'Dog':
      return <Dog className={className} />;
    case 'Cat':
      return <Cat className={className} />;
    case 'Bird':
      return <Bird className={className} />;
    default:
      return <PawPrint className={className} />;
  }
};

export default function App() {
  // Persistent State
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('safar_rescue_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [pets, setPets] = useState(() => {
    try {
      const saved = localStorage.getItem('safar_rescue_pets');
      return saved ? JSON.parse(saved) : INITIAL_PETS;
    } catch {
      return INITIAL_PETS;
    }
  });

  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem('safar_rescue_invoices');
      return saved ? JSON.parse(saved) : INITIAL_INVOICES;
    } catch {
      return INITIAL_INVOICES;
    }
  });

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | pets | invoices | settings
  const [selectedPetId, setSelectedPetId] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals State
  const [showPetModal, setShowPetModal] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [showInvoiceCreateModal, setShowInvoiceCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type: 'pet'|'charge'|'invoice', id, petId? }

  // Feedback Toast
  const [toastMessage, setToastMessage] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('safar_rescue_settings', JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('safar_rescue_pets', JSON.stringify(pets));
    } catch (e) {
      console.error('Failed to save pets', e);
    }
  }, [pets]);

  useEffect(() => {
    try {
      localStorage.setItem('safar_rescue_invoices', JSON.stringify(invoices));
    } catch (e) {
      console.error('Failed to save invoices', e);
    }
  }, [invoices]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2800);
  };

  // Calculations
  const getPetTotalCharges = (pet) => {
    if (!pet || !pet.charges) return 0;
    return pet.charges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  };

  const dashboardStats = useMemo(() => {
    const totalRescued = pets.length;
    const activeTreatments = pets.filter((p) => p.status === 'Under Treatment' || p.status === 'Rescued').length;

    let pendingAmount = 0;
    let totalBilled = 0;

    invoices.forEach((inv) => {
      const pet = pets.find((p) => p.id === inv.petId);
      if (!pet) return;
      const subtotal = getPetTotalCharges(pet);
      const grandTotal = Math.max(0, subtotal - (Number(inv.discount) || 0));
      totalBilled += grandTotal;
      if (inv.paymentStatus === 'Pending' || inv.paymentStatus === 'Partial') {
        pendingAmount += grandTotal;
      }
    });

    return {
      totalRescued,
      activeTreatments,
      pendingAmount,
      totalBilled,
    };
  }, [pets, invoices]);

  // Filtered Pets
  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const matchesStatus = statusFilter === 'All' || pet.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        pet.name.toLowerCase().includes(q) ||
        pet.id.toLowerCase().includes(q) ||
        pet.species.toLowerCase().includes(q) ||
        pet.location.toLowerCase().includes(q) ||
        (pet.caretakerName && pet.caretakerName.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [pets, searchQuery, statusFilter]);

  const selectedPet = useMemo(() => pets.find((p) => p.id === selectedPetId) || null, [pets, selectedPetId]);
  const selectedInvoice = useMemo(() => invoices.find((i) => i.id === selectedInvoiceId) || null, [invoices, selectedInvoiceId]);

  // Pet Form State
  const [petForm, setPetForm] = useState({
    name: '',
    species: 'Dog',
    breed: '',
    rescueDate: new Date().toISOString().split('T')[0],
    location: '',
    condition: '',
    caretakerName: '',
    caretakerPhone: '',
    status: 'Rescued',
  });

  const openAddPetModal = () => {
    setEditingPet(null);
    setPetForm({
      name: '',
      species: 'Dog',
      breed: '',
      rescueDate: new Date().toISOString().split('T')[0],
      location: '',
      condition: '',
      caretakerName: '',
      caretakerPhone: '',
      status: 'Rescued',
    });
    setShowPetModal(true);
  };

  const openEditPetModal = (pet) => {
    setEditingPet(pet);
    setPetForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed || '',
      rescueDate: pet.rescueDate,
      location: pet.location,
      condition: pet.condition || '',
      caretakerName: pet.caretakerName || '',
      caretakerPhone: pet.caretakerPhone || '',
      status: pet.status,
    });
    setShowPetModal(true);
  };

  const handleSavePet = (e) => {
    e.preventDefault();
    if (!petForm.name.trim()) {
      showToast('Please enter a pet name or ID.');
      return;
    }

    if (editingPet) {
      setPets((prev) => prev.map((p) => (p.id === editingPet.id ? { ...p, ...petForm } : p)));
      showToast(`Updated record for ${petForm.name}`);
    } else {
      const nextNum = 101 + pets.length + Math.floor(Math.random() * 10);
      const newPet = {
        id: `PET-${nextNum}`,
        ...petForm,
        charges: [],
      };
      setPets((prev) => [newPet, ...prev]);
      showToast(`Added ${newPet.name} (${newPet.id})`);
      setActiveTab('pets');
      setSelectedPetId(newPet.id);
    }
    setShowPetModal(false);
  };

  // Charge Form State
  const [chargeForm, setChargeForm] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'Vet Consultation',
    description: '',
    amount: '',
  });

  const handleAddCharge = (e) => {
    e.preventDefault();
    if (!selectedPet || !chargeForm.amount || Number(chargeForm.amount) <= 0) {
      showToast('Please enter a valid amount in ₹.');
      return;
    }
    const newCharge = {
      id: generateId('CHG'),
      date: chargeForm.date,
      category: chargeForm.category,
      description: chargeForm.description.trim() || chargeForm.category,
      amount: Number(chargeForm.amount),
    };
    setPets((prev) =>
      prev.map((p) => (p.id === selectedPet.id ? { ...p, charges: [...(p.charges || []), newCharge] } : p))
    );
    setChargeForm({
      date: new Date().toISOString().split('T')[0],
      category: 'Vet Consultation',
      description: '',
      amount: '',
    });
    setShowChargeModal(false);
    showToast(`Added ${formatINR(newCharge.amount)} charge`);
  };

  // Invoice Creation
  const handleCreateInvoiceForPet = (petId) => {
    const existing = invoices.find((inv) => inv.petId === petId);
    if (existing) {
      setSelectedInvoiceId(existing.id);
      setActiveTab('invoices');
      showToast(`Opened existing invoice ${existing.invoiceNumber}`);
      return;
    }
    const invNum = `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`;
    const newInv = {
      id: invNum,
      invoiceNumber: invNum,
      petId,
      date: new Date().toISOString().split('T')[0],
      discount: 0,
      paymentStatus: 'Pending',
      paymentMode: 'UPI',
      notes: '',
    };
    setInvoices((prev) => [newInv, ...prev]);
    setSelectedInvoiceId(newInv.id);
    setActiveTab('invoices');
    setShowInvoiceCreateModal(false);
    showToast(`Generated ${invNum}`);
  };

  const updateInvoiceField = (invoiceId, field, value) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? { ...inv, [field]: value } : inv)));
  };

  // Confirm Deletion
  const executeDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'pet') {
      setPets((prev) => prev.filter((p) => p.id !== deleteConfirm.id));
      setInvoices((prev) => prev.filter((i) => i.petId !== deleteConfirm.id));
      if (selectedPetId === deleteConfirm.id) setSelectedPetId(null);
      showToast('Pet record deleted');
    } else if (deleteConfirm.type === 'charge') {
      setPets((prev) =>
        prev.map((p) =>
          p.id === deleteConfirm.petId
            ? { ...p, charges: p.charges.filter((c) => c.id !== deleteConfirm.id) }
            : p
        )
      );
      showToast('Charge removed');
    } else if (deleteConfirm.type === 'invoice') {
      setInvoices((prev) => prev.filter((i) => i.id !== deleteConfirm.id));
      if (selectedInvoiceId === deleteConfirm.id) setSelectedInvoiceId(null);
      showToast('Invoice deleted');
    }
    setDeleteConfirm(null);
  };

  // WhatsApp / Clipboard Copy Helper
  const handleCopyInvoiceText = async (invoice, pet) => {
    if (!invoice || !pet) return;
    const subtotal = getPetTotalCharges(pet);
    const discount = Number(invoice.discount) || 0;
    const grandTotal = Math.max(0, subtotal - discount);

    const lines = [
      `*${settings.orgName}*`,
      `${settings.tagline}`,
      `----------------------------`,
      `*Invoice:* ${invoice.invoiceNumber}`,
      `*Date:* ${invoice.date}`,
      `*Status:* ${invoice.paymentStatus} (${invoice.paymentMode})`,
      ``,
      `*Pet Details:* ${pet.name} (${pet.id}) - ${pet.species}`,
      `*Rescued From:* ${pet.location}`,
      `*Bill To / Caretaker:* ${pet.caretakerName || 'Community Rescue'} (${pet.caretakerPhone || 'N/A'})`,
      ``,
      `*Itemized Rescue & Medical Charges:*`,
      ...(pet.charges || []).map(
        (c, idx) => `${idx + 1}. ${c.category} - ${c.description}: ${formatINR(c.amount)}`
      ),
      `----------------------------`,
      `Subtotal: ${formatINR(subtotal)}`,
      discount > 0 ? `Discount/Waiver: -${formatINR(discount)}` : null,
      `*Grand Total: ${formatINR(grandTotal)}*`,
      ``,
      `UPI ID for Payment/Donations: *${settings.upiId}*`,
      `Contact: ${settings.phone}`,
      `${settings.footerNote}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedId(invoice.id);
      showToast('Invoice summary copied for WhatsApp!');
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      showToast('Could not copy automatically. Please try again.');
    }
  };

  // Build jsPDF Document for Invoice
  const buildInvoicePdf = (invoice, pet) => {
    const subtotal = getPetTotalCharges(pet);
    const discount = Number(invoice.discount) || 0;
    const grandTotal = Math.max(0, subtotal - discount);

    const doc = new jsPDF();
    let y = 18;

    // Header
    doc.setFontSize(18);
    doc.setTextColor(15, 118, 110); // teal-700
    doc.text(settings.orgName || 'SAFAR Animal Rescue', 14, y);
    y += 7;

    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    const addrLines = doc.splitTextToSize(settings.address || '', 120);
    doc.text(addrLines, 14, y);
    y += addrLines.length * 4.5;
    doc.text(`${settings.phone || ''}  |  ${settings.email || ''}`, 14, y);
    y += 4.5;
    if (settings.regNumber) {
      doc.text(`Reg: ${settings.regNumber}`, 14, y);
      y += 4.5;
    }

    // Invoice Meta (Top Right)
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(`INVOICE: ${invoice.invoiceNumber}`, 196, 18, { align: 'right' });
    doc.setFontSize(9);
    doc.text(`Date: ${invoice.date}`, 196, 24, { align: 'right' });
    doc.text(`Status: ${String(invoice.paymentStatus || '').toUpperCase()}`, 196, 30, { align: 'right' });
    doc.text(`Mode: ${invoice.paymentMode || 'UPI'}`, 196, 36, { align: 'right' });

    y = Math.max(y + 4, 44);
    doc.setDrawColor(15, 118, 110);
    doc.setLineWidth(0.6);
    doc.line(14, y, 196, y);
    y += 8;

    // Bill To & Pet Details
    doc.setFontSize(10);
    doc.setTextColor(15, 118, 110);
    doc.text('BILL TO / CARETAKER', 14, y);
    doc.text('PET DETAILS', 110, y);
    y += 6;

    doc.setFontSize(9.5);
    doc.setTextColor(30, 30, 30);
    doc.text(pet.caretakerName || 'Community Rescue', 14, y);
    doc.text(`${pet.name} (${pet.id})`, 110, y);
    y += 5;
    doc.text(pet.caretakerPhone || 'N/A', 14, y);
    doc.text(`${pet.species}${pet.breed ? ` - ${pet.breed}` : ''}`, 110, y);
    y += 5;
    const locLines = doc.splitTextToSize(pet.location || '', 84);
    doc.text(locLines, 110, y);
    y += Math.max(locLines.length * 4.5, 5) + 4;

    // Charges Header
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(14, y, 196, y);
    y += 6;
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text('Description', 14, y);
    doc.text('Amount', 196, y, { align: 'right' });
    y += 3;
    doc.line(14, y, 196, y);
    y += 6;

    // Charges Rows
    doc.setFontSize(9.5);
    const charges = pet.charges || [];
    if (charges.length === 0) {
      doc.setTextColor(120, 120, 120);
      doc.text('No itemized charges recorded for this pet.', 14, y);
      y += 8;
    } else {
      charges.forEach((c) => {
        if (y > 260) {
          doc.addPage();
          y = 20;
        }
        doc.setTextColor(20, 20, 20);
        doc.text(String(c.category || 'Charge'), 14, y);
        doc.text(`Rs. ${Number(c.amount) || 0}`, 196, y, { align: 'right' });
        y += 4.5;
        if (c.description) {
          doc.setFontSize(8.5);
          doc.setTextColor(90, 90, 90);
          const descLines = doc.splitTextToSize(String(c.description), 140);
          doc.text(descLines, 14, y);
          y += descLines.length * 4 + 2;
          doc.setFontSize(9.5);
        } else {
          y += 2;
        }
      });
    }

    // Totals
    y += 2;
    doc.line(14, y, 196, y);
    y += 7;
    doc.setTextColor(60, 60, 60);
    doc.text('Subtotal', 130, y);
    doc.text(`Rs. ${subtotal}`, 196, y, { align: 'right' });
    y += 6;

    if (discount > 0) {
      doc.setTextColor(4, 120, 87);
      doc.text('Discount / Waiver', 130, y);
      doc.text(`- Rs. ${discount}`, 196, y, { align: 'right' });
      y += 6;
    }

    doc.setFontSize(12);
    doc.setTextColor(15, 118, 110);
    doc.text('Grand Total', 130, y);
    doc.text(`Rs. ${grandTotal}`, 196, y, { align: 'right' });
    y += 12;

    // UPI & Footer
    doc.setFontSize(9.5);
    doc.setTextColor(30, 30, 30);
    doc.text(`UPI ID for Payment / Donations: ${settings.upiId || ''}`, 14, y);
    y += 8;

    if (settings.footerNote) {
      doc.setFontSize(8.5);
      doc.setTextColor(110, 110, 110);
      const footerLines = doc.splitTextToSize(settings.footerNote, 182);
      doc.text(footerLines, 14, y);
    }

    return doc;
  };

  // PDF Share/Open Handler (Android APK) & Print Handler (Desktop Browser)
  const handlePrint = async (invoice, pet) => {
    if (!Capacitor.isNativePlatform()) {
      window.print();
      return;
    }

    if (!invoice || !pet) {
      showToast('Invoice data not found.');
      return;
    }

    try {
      const doc = buildInvoicePdf(invoice, pet);
      const dataUri = doc.output('datauristring');
      const base64Data = dataUri.split(',')[1];
      const safeId = String(invoice.invoiceNumber || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${safeId}.pdf`;

      const saved = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });

      await Share.share({
        title: fileName,
        text: `Invoice ${invoice.invoiceNumber} - ${pet.name}`,
        url: saved.uri,
        dialogTitle: 'Open or Share Invoice PDF',
      });
    } catch (err) {
      console.error('PDF share failed:', err);
      showToast('Could not open PDF share sheet.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans selection:bg-teal-200">
      {/* Print-specific CSS */}
      <style>{`
        @media print {
          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-area {
            display: block !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* Main Mobile-First Android Shell */}
      <div className="max-w-lg mx-auto min-h-screen bg-slate-50 shadow-2xl relative flex flex-col border-x border-slate-200/80 print-area">
        {/* Top Android Material 3 App Bar */}
        <header className="sticky top-0 z-30 bg-teal-700 text-white px-4 py-3.5 shadow-md no-print flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {(activeTab === 'pets' && selectedPet) || (activeTab === 'invoices' && selectedInvoice) ? (
              <button
                onClick={() => {
                  if (activeTab === 'pets') setSelectedPetId(null);
                  if (activeTab === 'invoices') setSelectedInvoiceId(null);
                }}
                className="p-2 -ml-2 rounded-full hover:bg-teal-600 active:scale-95 transition"
                aria-label="Go back"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <PawPrint className="w-5 h-5 text-teal-100" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="font-bold text-lg leading-tight truncate">
                {activeTab === 'dashboard' && settings.orgName}
                {activeTab === 'pets' && (selectedPet ? selectedPet.name : 'Rescued Pets')}
                {activeTab === 'invoices' && (selectedInvoice ? selectedInvoice.invoiceNumber : 'Invoices')}
                {activeTab === 'settings' && 'Organization Settings'}
              </h1>
              <p className="text-[11px] text-teal-100 truncate">
                {activeTab === 'dashboard' && 'Animal Rescue & Billing Tracker'}
                {activeTab === 'pets' && (selectedPet ? `${selectedPet.id} • ${selectedPet.species}` : `${pets.length} records saved`)}
                {activeTab === 'invoices' && (selectedInvoice ? 'Invoice Preview & Share' : `${invoices.length} invoices generated`)}
                {activeTab === 'settings' && 'Branding, Contact & UPI Details'}
              </p>
            </div>
          </div>

          {activeTab === 'dashboard' && (
            <button
              onClick={openAddPetModal}
              className="bg-teal-500 hover:bg-teal-400 active:scale-95 text-white p-2 rounded-full shadow-sm transition"
              title="Add Rescue Record"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto pb-24 px-4 pt-4 print-area">
          {/* ================= TAB 1: DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5">
              {/* Hero Welcome / Quick Action */}
              <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-3xl p-5 text-white shadow-lg relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 opacity-15 pointer-events-none">
                  <PawPrint className="w-36 h-36" />
                </div>
                <p className="text-xs font-medium uppercase tracking-wider text-teal-100 mb-1">
                  Rescue Operations Hub
                </p>
                <h2 className="text-xl font-bold mb-3">Ready to log a new rescue?</h2>
                <button
                  onClick={openAddPetModal}
                  className="inline-flex items-center gap-2 bg-white text-teal-800 font-semibold text-sm px-4 py-2.5 rounded-2xl shadow-sm hover:bg-teal-50 active:scale-95 transition"
                >
                  <Plus className="w-4 h-4" />
                  Add Rescue Record
                </button>
              </div>

              {/* 2x2 Summary KPI Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-2.5">
                    <PawPrint className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Total Rescued Pets</p>
                  <p className="text-2xl font-bold text-slate-900 mt-0.5">{dashboardStats.totalRescued}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2.5">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Active Treatments</p>
                  <p className="text-2xl font-bold text-slate-900 mt-0.5">{dashboardStats.activeTreatments}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Pending Invoices</p>
                  <p className="text-xl font-bold text-rose-600 mt-0.5 truncate">
                    {formatINR(dashboardStats.pendingAmount)}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5">
                    <IndianRupee className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Total Billed</p>
                  <p className="text-xl font-bold text-emerald-700 mt-0.5 truncate">
                    {formatINR(dashboardStats.totalBilled)}
                  </p>
                </div>
              </div>

              {/* Recent Rescue Activity */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-slate-800 text-base">Recent Rescues</h3>
                  <button
                    onClick={() => setActiveTab('pets')}
                    className="text-xs font-semibold text-teal-700 hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-2.5">
                  {pets.slice(0, 4).map((pet) => {
                    const total = getPetTotalCharges(pet);
                    return (
                      <div
                        key={pet.id}
                        onClick={() => {
                          setSelectedPetId(pet.id);
                          setActiveTab('pets');
                        }}
                        className="bg-white rounded-2xl p-3.5 border border-slate-200/70 shadow-sm flex items-center gap-3 cursor-pointer hover:border-teal-300 active:scale-[0.99] transition"
                      >
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 text-teal-700 flex items-center justify-center shrink-0">
                          <SpeciesIcon species={pet.species} className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 truncate">{pet.name}</p>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                STATUS_STYLES[pet.status] || 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {pet.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {pet.location}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm text-slate-900">{formatINR(total)}</p>
                          <p className="text-[10px] text-slate-400">{pet.charges?.length || 0} items</p>
                        </div>
                      </div>
                    );
                  })}
                  {pets.length === 0 && (
                    <div className="bg-white rounded-2xl p-6 text-center text-slate-500 text-sm border border-dashed border-slate-300">
                      No rescue records yet. Tap "Add Rescue Record" to start.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: RESCUED PETS ================= */}
          {activeTab === 'pets' && !selectedPet && (
            <div className="space-y-4">
              {/* Search & Filter */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search name, ID, location, caretaker..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {['All', ...STATUS_OPTIONS].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        statusFilter === status
                          ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pet Cards List */}
              <div className="space-y-3">
                {filteredPets.map((pet) => {
                  const total = getPetTotalCharges(pet);
                  return (
                    <div
                      key={pet.id}
                      onClick={() => setSelectedPetId(pet.id)}
                      className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:border-teal-400 transition cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                            <SpeciesIcon species={pet.species} className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-slate-900">{pet.name}</h3>
                              <span className="text-[11px] font-mono text-slate-400">{pet.id}</span>
                            </div>
                            <p className="text-xs text-slate-600">
                              {pet.species} {pet.breed ? `• ${pet.breed}` : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${
                            STATUS_STYLES[pet.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {pet.status}
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1 truncate max-w-[60%]">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{pet.location}</span>
                        </span>
                        <span className="font-bold text-slate-900 text-sm">{formatINR(total)}</span>
                      </div>
                    </div>
                  );
                })}
                {filteredPets.length === 0 && (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No matching rescue records found.
                  </div>
                )}
              </div>

              {/* Floating Action Button */}
              <button
                onClick={openAddPetModal}
                className="fixed bottom-20 right-5 sm:right-[calc(50%-230px)] z-20 bg-teal-700 hover:bg-teal-600 active:scale-95 text-white rounded-2xl px-4 py-3.5 shadow-xl flex items-center gap-2 font-semibold text-sm transition"
              >
                <Plus className="w-5 h-5" />
                Add Pet
              </button>
            </div>
          )}

          {/* ================= TAB 2B: PET DETAIL & CHARGES ================= */}
          {activeTab === 'pets' && selectedPet && (
            <div className="space-y-4">
              {/* Pet Profile Card */}
              <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <SpeciesIcon species={selectedPet.species} className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-slate-900">{selectedPet.name}</h2>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            STATUS_STYLES[selectedPet.status]
                          }`}
                        >
                          {selectedPet.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {selectedPet.id} • {selectedPet.species} {selectedPet.breed && `(${selectedPet.breed})`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditPetModal(selectedPet)}
                      className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                      title="Edit Pet"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm({ type: 'pet', id: selectedPet.id })}
                      className="p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Pet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>Rescued on: <strong>{selectedPet.rescueDate}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{selectedPet.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>
                      {selectedPet.caretakerName || 'Community Rescue'}{' '}
                      {selectedPet.caretakerPhone ? `• ${selectedPet.caretakerPhone}` : ''}
                    </span>
                  </div>
                </div>

                {selectedPet.condition && (
                  <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3 text-xs text-amber-900">
                    <p className="font-semibold mb-0.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Condition / Injury Notes
                    </p>
                    <p className="leading-relaxed">{selectedPet.condition}</p>
                  </div>
                )}

                <button
                  onClick={() => handleCreateInvoiceForPet(selectedPet.id)}
                  className="w-full bg-teal-700 hover:bg-teal-600 active:scale-[0.99] text-white font-semibold py-2.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <FileText className="w-4 h-4" />
                  Generate / View Invoice
                </button>
              </div>

              {/* Rescue & Medical Charges Section */}
              <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Rescue & Medical Charges</h3>
                    <p className="text-xs text-slate-500">Itemized billing in ₹</p>
                  </div>
                  <button
                    onClick={() => setShowChargeModal(true)}
                    className="bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold text-xs px-3 py-2 rounded-xl flex items-center gap-1 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Add Charge
                  </button>
                </div>

                <div className="space-y-2">
                  {(selectedPet.charges || []).map((charge) => (
                    <div
                      key={charge.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-teal-800">{charge.category}</p>
                        <p className="text-xs text-slate-600 truncate">{charge.description}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{charge.date}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold text-sm text-slate-900">{formatINR(charge.amount)}</span>
                        <button
                          onClick={() =>
                            setDeleteConfirm({ type: 'charge', id: charge.id, petId: selectedPet.id })
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {(!selectedPet.charges || selectedPet.charges.length === 0) && (
                    <div className="text-center py-6 text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                      No charges added yet. Tap "Add Charge" to record expenses.
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">Total Charges</span>
                  <span className="text-xl font-bold text-teal-700">
                    {formatINR(getPetTotalCharges(selectedPet))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: INVOICES LIST ================= */}
          {activeTab === 'invoices' && !selectedInvoice && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500 font-medium">
                  Tap an invoice to preview, print, or share on WhatsApp.
                </p>
                <button
                  onClick={() => setShowInvoiceCreateModal(true)}
                  className="bg-teal-700 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New
                </button>
              </div>

              <div className="space-y-3">
                {invoices.map((inv) => {
                  const pet = pets.find((p) => p.id === inv.petId);
                  if (!pet) return null;
                  const subtotal = getPetTotalCharges(pet);
                  const grandTotal = Math.max(0, subtotal - (Number(inv.discount) || 0));

                  return (
                    <div
                      key={inv.id}
                      onClick={() => setSelectedInvoiceId(inv.id)}
                      className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:border-teal-400 cursor-pointer transition"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{inv.invoiceNumber}</p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {pet.name} ({pet.species}) • {pet.caretakerName || 'Community Rescue'}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{inv.date} • {inv.paymentMode}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-base text-slate-900">{formatINR(grandTotal)}</p>
                          <span
                            className={`inline-block mt-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              PAYMENT_STYLES[inv.paymentStatus]
                            }`}
                          >
                            {inv.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {invoices.length === 0 && (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No invoices generated yet. Tap "+ New" to create one.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 3B: INVOICE DETAIL / PRINTABLE VIEW ================= */}
          {activeTab === 'invoices' && selectedInvoice && (() => {
            const pet = pets.find((p) => p.id === selectedInvoice.petId);
            if (!pet) {
              return (
                <div className="p-6 text-center text-slate-500">
                  Associated pet record not found.
                </div>
              );
            }
            const subtotal = getPetTotalCharges(pet);
            const discount = Number(selectedInvoice.discount) || 0;
            const grandTotal = Math.max(0, subtotal - discount);

            return (
              <div className="space-y-4">
                {/* Action Controls (Hidden when printing) */}
                <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm space-y-3 no-print">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePrint(selectedInvoice, pet)}
                      className="flex-1 bg-teal-700 hover:bg-teal-600 text-white font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      {Capacitor.isNativePlatform() ? (
                        <Download className="w-4 h-4" />
                      ) : (
                        <Printer className="w-4 h-4" />
                      )}
                      {Capacitor.isNativePlatform() ? 'Share / Open PDF' : 'Print / Save PDF'}
                    </button>
                    <button
                      onClick={() => handleCopyInvoiceText(selectedInvoice, pet)}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      {copiedId === selectedInvoice.id ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Share2 className="w-4 h-4" />
                      )}
                      {copiedId === selectedInvoice.id ? 'Copied!' : 'Copy for WhatsApp'}
                    </button>
                  </div>

                  {/* Quick Edit Payment & Discount */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Status</label>
                      <select
                        value={selectedInvoice.paymentStatus}
                        onChange={(e) => updateInvoiceField(selectedInvoice.id, 'paymentStatus', e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded-xl px-2 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Partial">Partial</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Mode</label>
                      <select
                        value={selectedInvoice.paymentMode}
                        onChange={(e) => updateInvoiceField(selectedInvoice.id, 'paymentMode', e.target.value)}
                        className="w-full text-xs border border-slate-200 rounded-xl px-2 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">Waiver (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={selectedInvoice.discount}
                        onChange={(e) =>
                          updateInvoiceField(selectedInvoice.id, 'discount', Math.max(0, Number(e.target.value)))
                        }
                        className="w-full text-xs border border-slate-200 rounded-xl px-2 py-1.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>
                </div>

                {/* PRINTABLE INVOICE SHEET */}
                <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm print-area">
                  {/* Org Header */}
                  <div className="flex items-start justify-between border-b-2 border-teal-700 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-teal-700 mb-1">
                        <PawPrint className="w-6 h-6" />
                        <h2 className="text-xl font-extrabold tracking-tight">{settings.orgName}</h2>
                      </div>
                      <p className="text-[11px] text-slate-500 max-w-[230px] leading-snug">{settings.address}</p>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {settings.phone} • {settings.email}
                      </p>
                      {settings.regNumber && (
                        <p className="text-[10px] text-slate-400 mt-0.5">Reg: {settings.regNumber}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Invoice</span>
                      <p className="font-mono font-bold text-sm text-slate-900 mt-0.5">
                        {selectedInvoice.invoiceNumber}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Date: {selectedInvoice.date}</p>
                      <span
                        className={`inline-block mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          PAYMENT_STYLES[selectedInvoice.paymentStatus]
                        }`}
                      >
                        {selectedInvoice.paymentStatus.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Bill To & Pet Info */}
                  <div className="grid grid-cols-2 gap-3 py-4 border-b border-slate-200 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Bill To / Caretaker
                      </p>
                      <p className="font-bold text-slate-900">{pet.caretakerName || 'Community Rescue'}</p>
                      <p className="text-slate-600">{pet.caretakerPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Pet Details
                      </p>
                      <p className="font-bold text-slate-900">
                        {pet.name} ({pet.id})
                      </p>
                      <p className="text-slate-600">
                        {pet.species} {pet.breed ? `• ${pet.breed}` : ''}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{pet.location}</p>
                    </div>
                  </div>

                  {/* Itemized Charges Table */}
                  <div className="py-4">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 text-left">
                          <th className="py-2 font-semibold">Description</th>
                          <th className="py-2 font-semibold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(pet.charges || []).map((c) => (
                          <tr key={c.id}>
                            <td className="py-2.5 pr-2">
                              <p className="font-semibold text-slate-800">{c.category}</p>
                              <p className="text-[11px] text-slate-500">{c.description}</p>
                            </td>
                            <td className="py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap align-top">
                              {formatINR(c.amount)}
                            </td>
                          </tr>
                        ))}
                        {(!pet.charges || pet.charges.length === 0) && (
                          <tr>
                            <td colSpan={2} className="py-4 text-center text-slate-400">
                              No itemized charges recorded for this pet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount / Waiver</span>
                        <span>- {formatINR(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                      <span>Grand Total</span>
                      <span className="text-teal-700">{formatINR(grandTotal)}</span>
                    </div>
                  </div>

                  {/* Payment Info / UPI Footer */}
                  <div className="mt-5 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 text-xs flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-800 flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-teal-700" />
                        Pay / Donate via UPI
                      </p>
                      <p className="font-mono text-teal-800 font-semibold mt-0.5">{settings.upiId}</p>
                      <p className="text-[10px] text-slate-500 mt-1">Mode: {selectedInvoice.paymentMode}</p>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 text-center mt-4 leading-relaxed">
                    {settings.footerNote}
                  </p>
                </div>

                {/* Delete Invoice Button (Hidden on print) */}
                <button
                  onClick={() => setDeleteConfirm({ type: 'invoice', id: selectedInvoice.id })}
                  className="w-full py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-2xl transition no-print flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Invoice
                </button>
              </div>
            );
          })()}

          {/* ================= TAB 4: SETTINGS ================= */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">Organization Profile</h2>
                    <p className="text-xs text-slate-500">Shown on all generated invoices</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Organization Name</label>
                    <input
                      type="text"
                      value={settings.orgName}
                      onChange={(e) => setSettings({ ...settings, orgName: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                    <textarea
                      rows={2}
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={settings.phone}
                        onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">UPI ID (for Payments / Donations)</label>
                    <input
                      type="text"
                      value={settings.upiId}
                      onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                      className="w-full font-mono border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NGO / Trust Reg. Number</label>
                    <input
                      type="text"
                      value={settings.regNumber}
                      onChange={(e) => setSettings({ ...settings, regNumber: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Invoice Footer Note</label>
                    <textarea
                      rows={2}
                      value={settings.footerNote}
                      onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-3 rounded-2xl">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>All changes are saved automatically to your device.</span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Bottom Android Material 3 Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] no-print">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'pets', label: 'Pets', icon: PawPrint },
            { id: 'invoices', label: 'Invoices', icon: FileText },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'pets') setSelectedPetId(null);
                  if (tab.id !== 'invoices') setSelectedInvoiceId(null);
                }}
                className="flex flex-col items-center gap-1 flex-1 py-1"
              >
                <div
                  className={`px-5 py-1.5 rounded-full transition ${
                    isActive ? 'bg-teal-100 text-teal-800' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'text-teal-800' : 'text-slate-500'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* ================= MODAL: ADD / EDIT PET ================= */}
        {showPetModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
            <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-slate-900">
                  {editingPet ? 'Edit Rescue Record' : 'Add Rescue Record'}
                </h2>
                <button
                  onClick={() => setShowPetModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSavePet} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Pet Name / ID *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Sheru"
                      value={petForm.name}
                      onChange={(e) => setPetForm({ ...petForm, name: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Species</label>
                    <select
                      value={petForm.species}
                      onChange={(e) => setPetForm({ ...petForm, species: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      {SPECIES_OPTIONS.map((sp) => (
                        <option key={sp} value={sp}>{sp}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Breed / Description</label>
                    <input
                      type="text"
                      placeholder="e.g., Indie, Calico"
                      value={petForm.breed}
                      onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Rescue Date</label>
                    <input
                      type="date"
                      value={petForm.rescueDate}
                      onChange={(e) => setPetForm({ ...petForm, rescueDate: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Rescue Location</label>
                  <input
                    type="text"
                    placeholder="e.g., FC Road, Pune"
                    value={petForm.location}
                    onChange={(e) => setPetForm({ ...petForm, location: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select
                    value={petForm.status}
                    onChange={(e) => setPetForm({ ...petForm, status: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Condition / Injury Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Describe injuries, symptoms, or treatment needs..."
                    value={petForm.condition}
                    onChange={(e) => setPetForm({ ...petForm, condition: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Caretaker / Donor</label>
                    <input
                      type="text"
                      placeholder="Full name"
                      value={petForm.caretakerName}
                      onChange={(e) => setPetForm({ ...petForm, caretakerName: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+91 ..."
                      value={petForm.caretakerPhone}
                      onChange={(e) => setPetForm({ ...petForm, caretakerPhone: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-700 hover:bg-teal-600 text-white font-bold py-3 rounded-2xl text-sm shadow-md mt-2"
                >
                  {editingPet ? 'Save Changes' : 'Create Rescue Record'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= MODAL: ADD CHARGE ================= */}
        {showChargeModal && selectedPet && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
            <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-slate-900">Add Charge for {selectedPet.name}</h2>
                <button
                  onClick={() => setShowChargeModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCharge} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                    <input
                      type="date"
                      value={chargeForm.date}
                      onChange={(e) => setChargeForm({ ...chargeForm, date: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="e.g., 500"
                      value={chargeForm.amount}
                      onChange={(e) => setChargeForm({ ...chargeForm, amount: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={chargeForm.category}
                    onChange={(e) => setChargeForm({ ...chargeForm, category: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {CHARGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="e.g., Rabies vaccine & bandage"
                    value={chargeForm.description}
                    onChange={(e) => setChargeForm({ ...chargeForm, description: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-700 hover:bg-teal-600 text-white font-bold py-3 rounded-2xl text-sm shadow-md mt-2"
                >
                  Add Charge
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= MODAL: SELECT PET FOR NEW INVOICE ================= */}
        {showInvoiceCreateModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print">
            <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[80vh] overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-lg text-slate-900">Generate Invoice</h2>
                <button
                  onClick={() => setShowInvoiceCreateModal(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-3">Select a rescued pet to generate or open its invoice:</p>
              <div className="space-y-2">
                {pets.map((pet) => (
                  <button
                    key={pet.id}
                    onClick={() => handleCreateInvoiceForPet(pet.id)}
                    className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 flex items-center justify-between transition"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">{pet.name} ({pet.id})</p>
                      <p className="text-xs text-slate-500">{pet.species} • {pet.charges?.length || 0} charges</p>
                    </div>
                    <span className="font-bold text-sm text-teal-700">{formatINR(getPetTotalCharges(pet))}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= MODAL: DELETE CONFIRMATION ================= */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
            <div className="bg-white w-full max-w-xs rounded-3xl p-5 shadow-2xl text-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Delete this {deleteConfirm.type}?</h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">This action cannot be undone.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  onClick={executeDelete}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 no-print animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}