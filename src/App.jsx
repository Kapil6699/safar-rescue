import React, { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { jsPDF } from 'jspdf';

const STORAGE_KEY = 'safar_rescue_pets_v1';
const THREE_MONTHS_MS = 90 * 24 * 60 * 60 * 1000;

const INITIAL_PETS = [
  {
    id: 'SAFAR-101',
    name: 'Sheru',
    species: 'Dog',
    status: 'In Treatment',
    location: 'College Road, Nashik',
    admittedAt: new Date(Date.now() - 12 * 86400000).toISOString().slice(0, 10),
    charges: [
      { id: 'c1', category: 'Rescue/Transport Fee', description: 'Local rescue van pickup (College Road)', amount: 750 },
      { id: 'c2', category: 'Vet Consultation', description: 'Ophthalmic checkup & deworming', amount: 500 },
      { id: 'c3', category: 'Medication', description: 'Eye drops, supplements & flea treatment', amount: 650 },
      { id: 'c4', category: 'Vaccination', description: 'Primary vaccination dose', amount: 900 },
      { id: 'c5', category: 'Boarding/Food', description: 'Foster care & recovery diet (10 days)', amount: 1000 },
    ],
  },
];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function getPetTotal(pet) {
  return (pet.charges || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

export function printOrExportInvoice(pet) {
  if (!pet) return;

  if (!Capacitor.isNativePlatform()) {
    window.print();
    return;
  }

  const doc = new jsPDF();
  const total = getPetTotal(pet);
  let y = 20;

  doc.setFontSize(18);
  doc.text('SAFAR Animal Rescue - Invoice', 14, y);
  y += 10;

  doc.setFontSize(11);
  doc.text(`Record ID: ${pet.id}`, 14, y);
  y += 7;
  doc.text(`Pet Name: ${pet.name} (${pet.species})`, 14, y);
  y += 7;
  doc.text(`Location: ${pet.location || 'N/A'}`, 14, y);
  y += 7;
  doc.text(`Admitted: ${pet.admittedAt || 'N/A'}`, 14, y);
  y += 7;
  doc.text(`Status: ${pet.status || 'Active'}`, 14, y);
  y += 12;

  doc.setFontSize(12);
  doc.text('Itemized Charges', 14, y);
  y += 8;

  doc.setFontSize(10);
  (pet.charges || []).forEach((item, index) => {
    const line = `${index + 1}. [${item.category}] ${item.description} - Rs. ${Number(item.amount || 0)}`;
    const wrapped = doc.splitTextToSize(line, 180);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 6 + 2;
    if (y > 265) {
      doc.addPage();
      y = 20;
    }
  });

  y += 6;
  doc.setFontSize(13);
  doc.text(`Total Payable: Rs. ${total}`, 14, y);

  doc.save(`safar-invoice-${pet.id}-${pet.name.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}

export default function App() {
  const [pets, setPets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial records
    }
    return INITIAL_PETS;
  });

  const [selectedId, setSelectedId] = useState(() => pets[0]?.id || '');
  const [filterWindow, setFilterWindow] = useState('90d');
  const [statusMessage, setStatusMessage] = useState('');

  const [newPet, setNewPet] = useState({
    name: '',
    species: 'Dog',
    location: '',
    admittedAt: new Date().toISOString().slice(0, 10),
  });

  const [newCharge, setNewCharge] = useState({
    category: 'Vet Consultation',
    description: '',
    amount: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
    } catch {
      setStatusMessage('Storage warning: could not save to localStorage.');
    }
  }, [pets]);

  const visiblePets = useMemo(() => {
    if (filterWindow === 'all') return pets;
    const cutoff = Date.now() - THREE_MONTHS_MS;
    return pets.filter((pet) => {
      const ts = new Date(pet.admittedAt).getTime();
      return Number.isNaN(ts) || ts >= cutoff;
    });
  }, [pets, filterWindow]);

  const activePet =
    visiblePets.find((p) => p.id === selectedId) ||
    pets.find((p) => p.id === selectedId) ||
    visiblePets[0] ||
    null;

  function addPet(e) {
    e.preventDefault();
    if (!newPet.name.trim()) return;

    const created = {
      id: `SAFAR-${Math.floor(100 + Math.random() * 900)}`,
      name: newPet.name.trim(),
      species: newPet.species,
      status: 'In Treatment',
      location: newPet.location.trim() || 'Field Rescue',
      admittedAt: newPet.admittedAt || new Date().toISOString().slice(0, 10),
      charges: [],
    };

    setPets((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewPet({
      name: '',
      species: 'Dog',
      location: '',
      admittedAt: new Date().toISOString().slice(0, 10),
    });
    setStatusMessage(`Added ${created.name} (${created.id}).`);
  }

  function addCharge(e) {
    e.preventDefault();
    if (!activePet || !newCharge.description.trim() || Number(newCharge.amount) <= 0) return;

    const item = {
      id: `chg-${Date.now()}`,
      category: newCharge.category,
      description: newCharge.description.trim(),
      amount: Number(newCharge.amount),
    };

    setPets((prev) =>
      prev.map((pet) =>
        pet.id === activePet.id ? { ...pet, charges: [...pet.charges, item] } : pet
      )
    );
    setNewCharge({ category: 'Vet Consultation', description: '', amount: '' });
    setStatusMessage(`Added ${formatINR(item.amount)} charge to ${activePet.name}.`);
  }

  function handlePrintInvoice() {
    if (!activePet) return;
    printOrExportInvoice(activePet);
    if (Capacitor.isNativePlatform()) {
      setStatusMessage(`Exported PDF invoice for ${activePet.name} to device Downloads.`);
    }
  }

  function exportBackupJson() {
    const blob = new Blob([JSON.stringify(pets, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safar-rescue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup JSON downloaded.');
  }

  const grandTotal = visiblePets.reduce((sum, pet) => sum + getPetTotal(pet), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
          <div>
            <h1 className="text-xl font-bold">SAFAR Animal Rescue Manager</h1>
            <p className="text-sm text-slate-600">
              Active Window Total ({filterWindow === '90d' ? 'Last 3 Months' : 'All Records'}):{' '}
              <strong className="text-slate-900">{formatINR(grandTotal)}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterWindow}
              onChange={(e) => setFilterWindow(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="90d">3-Month Window</option>
              <option value="all">All Records</option>
            </select>
            <button
              type="button"
              onClick={exportBackupJson}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium bg-white hover:bg-slate-100"
            >
              Backup JSON
            </button>
          </div>
        </header>

        {statusMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 rounded-lg text-sm">
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <section className="space-y-4">
            <form onSubmit={addPet} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <h2 className="font-semibold text-base">New Rescue Record</h2>
              <input
                type="text"
                placeholder="Pet name"
                value={newPet.name}
                onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newPet.species}
                  onChange={(e) => setNewPet({ ...newPet, species: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="date"
                  value={newPet.admittedAt}
                  onChange={(e) => setNewPet({ ...newPet, admittedAt: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Rescue location"
                value={newPet.location}
                onChange={(e) => setNewPet({ ...newPet, location: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full bg-slate-900 text-white rounded-lg py-2 text-sm font-medium hover:bg-slate-800"
              >
                Save Pet
              </button>
            </form>

            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <h2 className="font-semibold text-base">Rescued Pets ({visiblePets.length})</h2>
              {visiblePets.map((pet) => {
                const selected = activePet?.id === pet.id;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => setSelectedId(pet.id)}
                    className={`w-full text-left p-3 rounded-lg border transition ${
                      selected
                        ? 'border-slate-900 bg-slate-100'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{pet.name}</span>
                      <span className="text-sm font-semibold">{formatINR(getPetTotal(pet))}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {pet.id} · {pet.species} · {pet.admittedAt}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="md:col-span-2 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            {activePet ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-lg font-bold">
                      {activePet.name} — Invoice ({activePet.id})
                    </h2>
                    <p className="text-sm text-slate-600">
                      {activePet.species} · {activePet.location} · Admitted {activePet.admittedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePrintInvoice}
                    className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-800"
                  >
                    {Capacitor.isNativePlatform() ? 'Export Invoice PDF' : 'Print Invoice'}
                  </button>
                </div>

                <form onSubmit={addCharge} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={newCharge.category}
                    onChange={(e) => setNewCharge({ ...newCharge, category: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="Rescue/Transport Fee">Rescue/Transport</option>
                    <option value="Vet Consultation">Vet Consultation</option>
                    <option value="Medication">Medication</option>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Boarding/Food">Boarding/Food</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Charge description"
                    value={newCharge.description}
                    onChange={(e) => setNewCharge({ ...newCharge, description: e.target.value })}
                    className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                    required
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="₹"
                      value={newCharge.amount}
                      onChange={(e) => setNewCharge({ ...newCharge, amount: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      required
                    />
                    <button
                      type="submit"
                      className="bg-slate-900 text-white px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {(activePet.charges || []).length === 0 ? (
                    <p className="p-4 text-sm text-slate-500">No itemized charges recorded yet.</p>
                  ) : (
                    activePet.charges.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 text-sm">
                        <div>
                          <span className="font-medium text-slate-800">{item.category}:</span>{' '}
                          <span className="text-slate-600">{item.description}</span>
                        </div>
                        <span className="font-semibold">{formatINR(item.amount)}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex justify-end items-center pt-2 text-base font-bold">
                  Total Invoice: {formatINR(getPetTotal(activePet))}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">Select or add a rescue record to view its invoice.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}