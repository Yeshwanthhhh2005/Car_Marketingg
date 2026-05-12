import type { Car } from "@workspace/db";

export function buildCarCard(car: Car, isFavorited = false) {
  return {
    id: car.id,
    title: car.title,
    brand: car.brand,
    model: car.model,
    year: car.year,
    price: car.price,
    kmDriven: car.kmDriven,
    fuelType: car.fuelType,
    transmission: car.transmission,
    bodyType: car.bodyType,
    city: car.city,
    images: car.images ?? [],
    inspectionScore: car.inspectionScore ?? 0,
    isCertified: car.isCertified,
    emiStartsAt: car.emiStartsAt ?? 0,
    ownership: car.ownership,
    status: car.status,
    isFavorited,
    createdAt: car.createdAt?.toISOString(),
  };
}
