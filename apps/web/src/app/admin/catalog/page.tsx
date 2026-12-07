'use client';

import React, { useState } from 'react';
import { Car as CarIcon, Plus } from 'lucide-react';
import {
  createCarSchema,
  createVariantSchema,
  formatINR,
  type Car,
} from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';

export default function AdminCatalogPage() {
  const { store } = useGroupDrive();
  const cars = store.getCars();
  const variants = store.getVariants();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [bodyType, setBodyType] = useState<Car['body_type']>('SUV');
  const [description, setDescription] = useState('');
  const [carError, setCarError] = useState<string | null>(null);

  const [variantCarId, setVariantCarId] = useState(cars[0]?.id ?? '');
  const [variantName, setVariantName] = useState('');
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Automatic');
  const [baseExShowroom, setBaseExShowroom] = useState('1500000');
  const [variantError, setVariantError] = useState<string | null>(null);

  const handleAddCar = (e: React.FormEvent) => {
    e.preventDefault();
    setCarError(null);
    const parsed = createCarSchema.safeParse({
      brand,
      model,
      body_type: bodyType,
      fuel_types: [fuelType],
      description,
    });
    if (!parsed.success) {
      setCarError(parsed.error.issues[0]?.message ?? 'Invalid car data');
      return;
    }
    const created = store.createCar(parsed.data);
    setVariantCarId(created.id);
    setBrand('');
    setModel('');
    setDescription('');
  };

  const handleAddVariant = (e: React.FormEvent) => {
    e.preventDefault();
    setVariantError(null);
    const parsed = createVariantSchema.safeParse({
      car_id: variantCarId,
      name: variantName,
      fuel_type: fuelType,
      transmission,
      base_ex_showroom: Number(baseExShowroom),
    });
    if (!parsed.success) {
      setVariantError(parsed.error.issues[0]?.message ?? 'Invalid variant data');
      return;
    }
    store.createVariant(parsed.data);
    setVariantName('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Cars & Variants Catalog
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage car models and trims available for group demand pooling.
        </p>
      </div>

      {/* Forms */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleAddCar}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Plus className="h-4 w-4 text-brand-700" /> Add Car Model
          </h2>
          {carError ? (
            <p className="text-xs font-medium text-rose-600">{carError}</p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Brand (e.g. Kia)"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Model (e.g. Seltos)"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
            <select
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value as Car['body_type'])}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="SUV">SUV</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="EV">EV</option>
              <option value="MPV">MPV</option>
            </select>
            <input
              type="text"
              required
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-800"
          >
            Add Car Model
          </button>
        </form>

        <form
          onSubmit={handleAddVariant}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Plus className="h-4 w-4 text-brand-700" /> Add Trim / Variant
          </h2>
          {variantError ? (
            <p className="text-xs font-medium text-rose-600">{variantError}</p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={variantCarId}
              onChange={(e) => setVariantCarId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm sm:col-span-2"
            >
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.model}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Variant Name (e.g. GTX+ Turbo DCT)"
              value={variantName}
              onChange={(e) => setVariantName(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Base Ex-Showroom ₹"
              value={baseExShowroom}
              onChange={(e) => setBaseExShowroom(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums"
            />
            <input
              type="text"
              required
              placeholder="Fuel Type"
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Transmission"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-800"
          >
            Add Variant
          </button>
        </form>
      </div>

      {/* Catalog List */}
      <div className="grid gap-4 md:grid-cols-2">
        {cars.map((car) => {
          const carVariants = variants.filter((v) => v.car_id === car.id);
          return (
            <div
              key={car.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700">
                  <CarIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">
                    {car.brand} {car.model}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {car.body_type} • {car.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/70">
                {carVariants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">{v.name}</span>
                      <span className="ml-2 text-slate-500">
                        {v.fuel_type} • {v.transmission}
                      </span>
                    </div>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatINR(v.base_ex_showroom)}
                    </span>
                  </div>
                ))}
                {carVariants.length === 0 ? (
                  <div className="px-3.5 py-2.5 text-xs text-slate-400">
                    No variants added yet.
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
