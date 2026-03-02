/**
 * Patrimo — Script de seed (Story 1.2 — CA-1.2.7)
 *
 * Crée :
 *   - 1 tenant : acme
 *   - 1 admin  : admin@acme.com (pwd: Admin1234!)
 *   - 3 départements : Informatique, Logistique, Direction
 *   - 2 locations   : Siège Paris, Entrepôt Lyon
 *   - 10 assets de catégories variées (propriétés JSONB)
 *
 * Exécution : pnpm --filter @patrimo/db db:seed
 */

import { PrismaClient, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { customAlphabet } from 'nanoid';

const prisma = new PrismaClient();
const nanoid = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 8);

function qrCode(): string {
    return `PAT-${nanoid()}`;
}

async function main(): Promise<void> {
    console.log('🌱 Seeding database...');

    // ─── Tenant ──────────────────────────────────────────────────────────────
    const tenant = await prisma.tenant.upsert({
        where: { slug: 'acme' },
        update: {},
        create: {
            name: 'Acme Corp',
            slug: 'acme',
            plan: 'free',
        },
    });
    console.log(`✅ Tenant: ${tenant.name} (${tenant.id})`);

    // ─── Departments ─────────────────────────────────────────────────────────
    const [deptIT, deptLogistique, deptDirection] = await Promise.all([
        prisma.department.upsert({
            where: { tenant_id_name: { tenant_id: tenant.id, name: 'Informatique' } },
            update: {},
            create: { tenant_id: tenant.id, name: 'Informatique' },
        }),
        prisma.department.upsert({
            where: { tenant_id_name: { tenant_id: tenant.id, name: 'Logistique' } },
            update: {},
            create: { tenant_id: tenant.id, name: 'Logistique' },
        }),
        prisma.department.upsert({
            where: { tenant_id_name: { tenant_id: tenant.id, name: 'Direction' } },
            update: {},
            create: { tenant_id: tenant.id, name: 'Direction' },
        }),
    ]);
    console.log(`✅ Departments: ${[deptIT, deptLogistique, deptDirection].map((d) => d.name).join(', ')}`);

    // ─── Locations ───────────────────────────────────────────────────────────
    const [locParis, locLyon] = await Promise.all([
        prisma.location.upsert({
            where: { tenant_id_name: { tenant_id: tenant.id, name: 'Siège Paris' } },
            update: {},
            create: { tenant_id: tenant.id, name: 'Siège Paris', address: '123 Rue de Rivoli, 75001 Paris' },
        }),
        prisma.location.upsert({
            where: { tenant_id_name: { tenant_id: tenant.id, name: 'Entrepôt Lyon' } },
            update: {},
            create: { tenant_id: tenant.id, name: 'Entrepôt Lyon', address: '45 Avenue Berthelot, 69007 Lyon' },
        }),
    ]);
    console.log(`✅ Locations: ${[locParis, locLyon].map((l) => l.name).join(', ')}`);

    // ─── Admin user ──────────────────────────────────────────────────────────
    const passwordHash = await bcrypt.hash('Admin1234!', 12);
    const admin = await prisma.user.upsert({
        where: { tenant_id_email: { tenant_id: tenant.id, email: 'admin@acme.com' } },
        update: {},
        create: {
            tenant_id: tenant.id,
            email: 'admin@acme.com',
            password_hash: passwordHash,
            first_name: 'Admin',
            last_name: 'Acme',
            role: 'admin',
            department_id: deptDirection.id,
        },
    });
    console.log(`✅ Admin: ${admin.email} (${admin.id})`);

    // ─── Assets ──────────────────────────────────────────────────────────────
    type AssetCreateInput = {
        name: string;
        category: string;
        status?: string;
        qr_code: string;
        properties: Prisma.InputJsonValue;
        purchase_date?: Date;
        purchase_price?: number;
        department_id?: string;
        location_id?: string;
    };

    const assetsData: AssetCreateInput[] = [
        // 4× IT — Laptops
        {
            name: 'Dell XPS 15 — SN001',
            category: 'IT',
            qr_code: qrCode(),
            department_id: deptIT.id,
            location_id: locParis.id,
            purchase_date: new Date('2023-06-01'),
            purchase_price: 1499.99,
            properties: { brand: 'Dell', model: 'XPS 15', serial_number: 'SN-DEL-001', ram_gb: 16, os: 'Windows 11' },
        },
        {
            name: 'Dell XPS 15 — SN002',
            category: 'IT',
            qr_code: qrCode(),
            department_id: deptIT.id,
            location_id: locParis.id,
            purchase_date: new Date('2023-06-01'),
            purchase_price: 1499.99,
            properties: { brand: 'Dell', model: 'XPS 15', serial_number: 'SN-DEL-002', ram_gb: 16, os: 'Windows 11' },
        },
        {
            name: 'MacBook Pro M3 — SN001',
            category: 'IT',
            qr_code: qrCode(),
            department_id: deptDirection.id,
            location_id: locParis.id,
            purchase_date: new Date('2024-01-15'),
            purchase_price: 2399.0,
            properties: { brand: 'Apple', model: 'MacBook Pro M3', serial_number: 'SN-APL-001', ram_gb: 24, os: 'macOS 14' },
        },
        {
            name: 'Écran Samsung 27" — SN001',
            category: 'IT',
            qr_code: qrCode(),
            department_id: deptIT.id,
            location_id: locParis.id,
            purchase_date: new Date('2022-09-10'),
            purchase_price: 349.0,
            properties: { brand: 'Samsung', model: 'U27B550', serial_number: 'SN-SAM-001', resolution: '4K', port: 'USB-C' },
        },
        // 2× FURNITURE
        {
            name: 'Bureau réglable électrique — B001',
            category: 'FURNITURE',
            qr_code: qrCode(),
            department_id: deptDirection.id,
            location_id: locParis.id,
            purchase_date: new Date('2022-03-15'),
            purchase_price: 899.0,
            properties: { brand: 'Flexispot', model: 'E7', color: 'blanc', height_range_cm: '60-125', motor: 'dual' },
        },
        {
            name: 'Chaise ergonomique — C001',
            category: 'FURNITURE',
            qr_code: qrCode(),
            department_id: deptDirection.id,
            location_id: locParis.id,
            purchase_date: new Date('2022-03-15'),
            purchase_price: 699.0,
            properties: { brand: 'Herman Miller', model: 'Aeron', size: 'B', color: 'graphite', lumbar: true },
        },
        // 2× VEHICLE
        {
            name: 'Renault Kangoo E-Tech — AA-123-BB',
            category: 'VEHICLE',
            qr_code: qrCode(),
            department_id: deptLogistique.id,
            location_id: locLyon.id,
            purchase_date: new Date('2023-11-01'),
            purchase_price: 28500.0,
            properties: { make: 'Renault', model: 'Kangoo E-Tech', plate: 'AA-123-BB', year: 2023, fuel: 'electric', range_km: 265 },
        },
        {
            name: 'Citroën Berlingo — BB-456-CC',
            category: 'VEHICLE',
            qr_code: qrCode(),
            department_id: deptLogistique.id,
            location_id: locLyon.id,
            purchase_date: new Date('2022-07-20'),
            purchase_price: 22000.0,
            properties: { make: 'Citroën', model: 'Berlingo', plate: 'BB-456-CC', year: 2022, fuel: 'diesel' },
        },
        // 1× LICENSE
        {
            name: 'Microsoft 365 Business — 50 sièges',
            category: 'LICENSE',
            qr_code: qrCode(),
            department_id: deptIT.id,
            purchase_date: new Date('2025-01-01'),
            purchase_price: 3600.0,
            properties: {
                vendor: 'Microsoft',
                product: 'Microsoft 365 Business Standard',
                seats: 50,
                expiry_date: '2026-01-01',
                subscription_id: 'MS-365-ACME-001',
            },
        },
        // 1× CONSUMABLE
        {
            name: 'Cartouches HP 305XL — Lot 100',
            category: 'CONSUMABLE',
            qr_code: qrCode(),
            department_id: deptLogistique.id,
            location_id: locLyon.id,
            purchase_date: new Date('2025-02-01'),
            purchase_price: 450.0,
            properties: {
                brand: 'HP',
                model: '305XL',
                type: 'ink',
                quantity: 100,
                color_set: ['black', 'cyan', 'magenta', 'yellow'],
            },
        },
    ];

    let assetCount = 0;
    for (const assetData of assetsData) {
        await prisma.asset.create({
            data: {
                tenant_id: tenant.id,
                name: assetData.name,
                category: assetData.category,
                status: assetData.status ?? 'available',
                qr_code: assetData.qr_code,
                properties: assetData.properties,
                purchase_date: assetData.purchase_date,
                purchase_price: assetData.purchase_price,
                department_id: assetData.department_id,
                location_id: assetData.location_id,
            },
        });
        assetCount++;
    }
    console.log(`✅ Assets: ${assetCount} créés`);

    console.log('\n🎉 Seed terminé avec succès !');
    console.log(`   Tenant  : ${tenant.slug} (${tenant.id})`);
    console.log(`   Admin   : admin@acme.com / Admin1234!`);
    console.log(`   Assets  : ${assetCount} assets de catégories variées`);
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
