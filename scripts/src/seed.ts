import bcrypt from "bcryptjs";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function upsertUser(args: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: string;
  isVerified: boolean;
}): Promise<number> {
  const hash = await bcrypt.hash(args.password, 10);
  const { rows } = await pool.query<{ id: number }>(
    `insert into users (name, email, phone, password_hash, role, is_verified)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (email) do update set
       name = excluded.name,
       phone = excluded.phone,
       password_hash = excluded.password_hash,
       role = excluded.role,
       is_verified = excluded.is_verified
     returning id`,
    [args.name, args.email, args.phone, hash, args.role, args.isVerified],
  );
  return rows[0].id;
}

type SampleCar = {
  title: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  kmDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: string;
  city: string;
  color: string;
  engineCC: number;
  maxPower: string;
  mileage: string;
  seatingCapacity: number;
  ownership: number;
  description: string;
  images: string[];
  features: string[];
  inspectionScore: number;
  isCertified: boolean;
  isFeatured: boolean;
  emiStartsAt: number;
};

const CARS: SampleCar[] = [
  {
    title: "Maruti Suzuki Swift VXi",
    brand: "Maruti Suzuki",
    model: "Swift",
    year: 2021,
    price: 625000,
    kmDriven: 28400,
    fuelType: "petrol",
    transmission: "manual",
    bodyType: "hatchback",
    city: "Mumbai",
    color: "Pearl Arctic White",
    engineCC: 1197,
    maxPower: "82 bhp",
    mileage: "22.0 kmpl",
    seatingCapacity: 5,
    ownership: 1,
    description:
      "Single-owner Swift in excellent condition. Recently serviced. All four tyres replaced last month.",
    images: [
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200&q=80",
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80",
    ],
    features: ["Power Steering", "ABS", "Airbags", "Music System", "AC"],
    inspectionScore: 92,
    isCertified: true,
    isFeatured: true,
    emiStartsAt: 11999,
  },
  {
    title: "Hyundai Creta SX",
    brand: "Hyundai",
    model: "Creta",
    year: 2022,
    price: 1485000,
    kmDriven: 21500,
    fuelType: "diesel",
    transmission: "automatic",
    bodyType: "suv",
    city: "Bengaluru",
    color: "Phantom Black",
    engineCC: 1493,
    maxPower: "113 bhp",
    mileage: "18.5 kmpl",
    seatingCapacity: 5,
    ownership: 1,
    description:
      "Top-end SX trim with sunroof, ventilated seats, and 8-speaker BOSE audio. Comprehensive insurance valid till 2027.",
    images: [
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80",
    ],
    features: ["Sunroof", "Ventilated Seats", "Cruise Control", "Touchscreen", "Push-Button Start"],
    inspectionScore: 95,
    isCertified: true,
    isFeatured: true,
    emiStartsAt: 26999,
  },
  {
    title: "Honda City ZX",
    brand: "Honda",
    model: "City",
    year: 2020,
    price: 985000,
    kmDriven: 41200,
    fuelType: "petrol",
    transmission: "automatic",
    bodyType: "sedan",
    city: "Pune",
    color: "Lunar Silver Metallic",
    engineCC: 1498,
    maxPower: "119 bhp",
    mileage: "17.4 kmpl",
    seatingCapacity: 5,
    ownership: 2,
    description:
      "Well-maintained City ZX. Honda service history. New battery installed this year.",
    images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=80",
    ],
    features: ["Sunroof", "Leather Seats", "Cruise Control", "Touchscreen"],
    inspectionScore: 88,
    isCertified: true,
    isFeatured: false,
    emiStartsAt: 17999,
  },
  {
    title: "Tata Nexon XZ+",
    brand: "Tata",
    model: "Nexon",
    year: 2023,
    price: 1075000,
    kmDriven: 12800,
    fuelType: "petrol",
    transmission: "manual",
    bodyType: "suv",
    city: "Delhi",
    color: "Atlas Black",
    engineCC: 1199,
    maxPower: "118 bhp",
    mileage: "17.3 kmpl",
    seatingCapacity: 5,
    ownership: 1,
    description:
      "5-star GNCAP safety. iRA connected car features. Wireless Android Auto + CarPlay.",
    images: [
      "https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80",
    ],
    features: ["6 Airbags", "ESP", "Wireless Charger", "Air Purifier"],
    inspectionScore: 94,
    isCertified: true,
    isFeatured: true,
    emiStartsAt: 19499,
  },
  {
    title: "Toyota Innova Crysta GX",
    brand: "Toyota",
    model: "Innova Crysta",
    year: 2019,
    price: 1525000,
    kmDriven: 68300,
    fuelType: "diesel",
    transmission: "manual",
    bodyType: "suv",
    city: "Hyderabad",
    color: "Super White",
    engineCC: 2393,
    maxPower: "148 bhp",
    mileage: "13.5 kmpl",
    seatingCapacity: 8,
    ownership: 2,
    description:
      "8-seater family car. Recently overhauled engine. Tyres at 70% tread.",
    images: [
      "https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=1200&q=80",
    ],
    features: ["Rear AC", "Captain Seats", "Reverse Camera"],
    inspectionScore: 86,
    isCertified: false,
    isFeatured: false,
    emiStartsAt: 27999,
  },
  {
    title: "Mahindra Thar LX",
    brand: "Mahindra",
    model: "Thar",
    year: 2022,
    price: 1645000,
    kmDriven: 18900,
    fuelType: "diesel",
    transmission: "manual",
    bodyType: "suv",
    city: "Chennai",
    color: "Red Rage",
    engineCC: 2184,
    maxPower: "130 bhp",
    mileage: "15.2 kmpl",
    seatingCapacity: 4,
    ownership: 1,
    description:
      "4x4 LX hard-top. Off-roader's dream. All-terrain tyres, snorkel pre-fitted.",
    images: [
      "https://images.unsplash.com/photo-1597007030739-6d2e7f50a09e?w=1200&q=80",
    ],
    features: ["4WD", "Cruise Control", "Touchscreen", "Hill Hold"],
    inspectionScore: 91,
    isCertified: true,
    isFeatured: true,
    emiStartsAt: 29999,
  },
];

async function seedCars(sellerId: number) {
  for (const car of CARS) {
    await pool.query(
      `insert into cars (
         seller_id, title, brand, model, year, price, km_driven, fuel_type,
         transmission, body_type, city, color, engine_cc, max_power, mileage,
         seating_capacity, ownership, description, images, features,
         inspection_score, is_certified, is_featured, emi_starts_at, status
       )
       select $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
              $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, 'available'
       where not exists (
         select 1 from cars where title = $2 and brand = $3 and year = $5
       )`,
      [
        sellerId,
        car.title,
        car.brand,
        car.model,
        car.year,
        car.price,
        car.kmDriven,
        car.fuelType,
        car.transmission,
        car.bodyType,
        car.city,
        car.color,
        car.engineCC,
        car.maxPower,
        car.mileage,
        car.seatingCapacity,
        car.ownership,
        car.description,
        car.images,
        car.features,
        car.inspectionScore,
        car.isCertified,
        car.isFeatured,
        car.emiStartsAt,
      ],
    );
  }
}

const TESTIMONIALS = [
  { name: "Rahul Sharma", city: "Delhi", rating: 5, review: "Bought a Creta in three days. Inspection report was detailed; price was fair.", car: "Hyundai Creta 2021", avatar: "https://i.pravatar.cc/100?img=1" },
  { name: "Priya Mehta", city: "Mumbai", rating: 5, review: "Sold my Honda City in a week. AI valuation matched the final offer.", car: "Honda City 2019", avatar: "https://i.pravatar.cc/100?img=2" },
  { name: "Arjun Nair", city: "Bengaluru", rating: 4, review: "200-point inspection gave me real confidence. Doorstep delivery was smooth.", car: "Toyota Fortuner 2021", avatar: "https://i.pravatar.cc/100?img=3" },
  { name: "Sneha Patel", city: "Ahmedabad", rating: 5, review: "EMI calculator helped me plan. Certified tag held up after delivery.", car: "Kia Seltos 2022", avatar: "https://i.pravatar.cc/100?img=4" },
  { name: "Vikram Singh", city: "Jaipur", rating: 5, review: "Was nervous buying a used luxury car — certification removed every doubt.", car: "BMW 3 Series 2020", avatar: "https://i.pravatar.cc/100?img=5" },
  { name: "Ananya Krishnan", city: "Chennai", rating: 4, review: "Test drive at home was a game changer. Inspector was knowledgeable.", car: "Tata Nexon EV 2022", avatar: "https://i.pravatar.cc/100?img=6" },
];

async function seedTestimonials() {
  for (const t of TESTIMONIALS) {
    await pool.query(
      `insert into testimonials (customer_name, avatar_url, city, rating, review, car_purchased)
       select $1, $2, $3, $4, $5, $6
       where not exists (select 1 from testimonials where customer_name = $1 and car_purchased = $6)`,
      [t.name, t.avatar, t.city, t.rating, t.review, t.car],
    );
  }
}

async function main() {
  console.log("Seeding admin user…");
  const adminId = await upsertUser({
    name: "AutoPrime Admin",
    email: "admin@autoprime.in",
    phone: "+919999900001",
    password: "admin123",
    role: "admin",
    isVerified: true,
  });
  console.log(`  admin id=${adminId} email=admin@autoprime.in password=admin123`);

  console.log("Seeding sample buyer…");
  const buyerId = await upsertUser({
    name: "Demo Buyer",
    email: "buyer@autoprime.in",
    phone: "+919999900002",
    password: "buyer123",
    role: "buyer",
    isVerified: true,
  });
  console.log(`  buyer id=${buyerId} email=buyer@autoprime.in password=buyer123`);

  console.log("Seeding sample seller…");
  const sellerId = await upsertUser({
    name: "Demo Seller",
    email: "seller@autoprime.in",
    phone: "+919999900003",
    password: "seller123",
    role: "seller",
    isVerified: true,
  });
  console.log(`  seller id=${sellerId} email=seller@autoprime.in password=seller123`);

  console.log(`Seeding ${CARS.length} cars (idempotent)…`);
  await seedCars(sellerId);

  console.log(`Seeding ${TESTIMONIALS.length} testimonials (idempotent)…`);
  await seedTestimonials();

  const { rows } = await pool.query<{ count: string }>("select count(*) from cars");
  console.log(`  cars in DB: ${rows[0].count}`);

  console.log("Done.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => pool.end());
