import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET: Get products for the authenticated user
export async function GET(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id },
            include: { products: { orderBy: { order: 'asc' } } }
        });

        if (!profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        return NextResponse.json({ products: profile.products });
    } catch (error) {
        console.error("Products GET error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST: Create a new product
export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id }
        });

        if (!profile) {
            return NextResponse.json({ error: "Profile not found" }, { status: 404 });
        }

        const { name, description, price, currency, imageUrl, buyUrl, order } = await request.json();

        if (!name || price === undefined || !buyUrl) {
            return NextResponse.json({ error: "Name, price, and buyUrl are required" }, { status: 400 });
        }

        const product = await prisma.product.create({
            data: {
                profileId: profile.id,
                name,
                description: description || null,
                price: parseFloat(price),
                currency: currency || "USD",
                imageUrl: imageUrl || null,
                buyUrl,
                order: order || 0
            }
        });

        return NextResponse.json({ product });
    } catch (error) {
        console.error("Products POST error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// PUT: Update a product
export async function PUT(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id, name, description, price, currency, imageUrl, buyUrl, isActive, order } = await request.json();

        if (!id) {
            return NextResponse.json({ error: "Product ID required" }, { status: 400 });
        }

        // Verify ownership
        const existingProduct = await prisma.product.findUnique({
            where: { id },
            include: { profile: true }
        });

        if (!existingProduct || existingProduct.profile.userId !== session.user.id) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        const product = await prisma.product.update({
            where: { id },
            data: {
                name: name !== undefined ? name : existingProduct.name,
                description: description !== undefined ? description : existingProduct.description,
                price: price !== undefined ? parseFloat(price) : existingProduct.price,
                currency: currency !== undefined ? currency : existingProduct.currency,
                imageUrl: imageUrl !== undefined ? imageUrl : existingProduct.imageUrl,
                buyUrl: buyUrl !== undefined ? buyUrl : existingProduct.buyUrl,
                isActive: isActive !== undefined ? isActive : existingProduct.isActive,
                order: order !== undefined ? order : existingProduct.order
            }
        });

        return NextResponse.json({ product });
    } catch (error) {
        console.error("Products PUT error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// DELETE: Delete a product
export async function DELETE(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "Product ID required" }, { status: 400 });
        }

        // Verify ownership
        const existingProduct = await prisma.product.findUnique({
            where: { id },
            include: { profile: true }
        });

        if (!existingProduct || existingProduct.profile.userId !== session.user.id) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        await prisma.product.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Products DELETE error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

