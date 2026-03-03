"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export const onBoardUser = async () => {
  try {
    const user = await currentUser();

    if (!user) {
      return { success: false, error: "No authenticated user found" };
    }

    const { id, firstName, lastName, imageUrl, emailAddresses } = user;

    const userData = {
      firstName: firstName || null,
      lastName: lastName || null,
      imageUrl: imageUrl || null,
      email: emailAddresses[0]?.emailAddress || "",
    };

    try {
      const newUser = await db.user.upsert({
        where: { clerkId: id },
        update: userData, // Uses the shared object
        create: {
          clerkId: id,    // clerkId is required for creation
          ...userData,    // Spreads the rest of the data
        },
      });

      return {
        success: true,
        user: newUser,
        message: "User onboarded successfully",
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to sync user data",
        error: error.message,
      };
    }
  } catch (error) {
    console.error("Error onboarding user", error)
    return {
      success: false,
      error: "Failed to onboard user"
    }
  }
}

export const currentUserRole = async () => {
  try {
    const user = await currentUser();

    if (!user) return null; // No one is logged in

    const dbUser = await db.user.findUnique({
      where: { clerkId: user.id },
      select: { role: true }
    });

    return dbUser?.role || "ADMIN";

  } catch (error) {
    console.error("Error fetching user role:", error);
    return null;
  }
};

export const getCurrentUser = async () => {
  const user = await currentUser()

  const dbUser = await db.user.findUnique({
    where: {
      clerkId: user.id
    },
    select: {
      id: true
    }
  })

  return dbUser;
}
