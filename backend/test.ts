// @ts-nocheck
const BASE = "http://localhost:3000";

let adminToken = "";
let userToken = "";
let ownerToken = "";
let storeId = 0;
let normalUserId = 0;
let ownerUserId = 0;

const passed: string[] = [];
const failed: string[] = [];

async function req(
  method: string,
  path: string,
  body?: object,
  token?: string
) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function assert(name: string, condition: boolean, details?: string) {
  if (condition) {
    passed.push(name);
    console.log(`  ✅ ${name}`);
  } else {
    failed.push(name);
    console.log(`  ❌ ${name}${details ? ` — ${details}` : ""}`);
  }
}

async function run() {
  console.log("\n=== 1. HEALTH CHECK ===");
  {
    const r = await req("GET", "/health");
    assert("Health endpoint", r.status === 200 && r.data?.status === "ok");
  }

  console.log("\n=== 2. AUTH: SIGNUP VALIDATION ===");
  {
    const r = await req("POST", "/api/auth/signup", {
      name: "Short",
      email: "bad",
      password: "weak",
      address: "x",
    });
    assert("Signup validation rejects bad data", r.status === 400 && r.data?.errors?.length > 0, JSON.stringify(r.data));
  }

  console.log("\n=== 3. AUTH: ADMIN LOGIN ===");
  {
    const r = await req("POST", "/api/auth/login", {
      email: "admin@storerating.com",
      password: "Admin@1234",
    });
    assert("Admin login succeeds", r.status === 200 && !!r.data?.token, JSON.stringify(r.data));
    adminToken = r.data?.token || "";
  }

  console.log("\n=== 4. AUTH: WRONG PASSWORD ===");
  {
    const r = await req("POST", "/api/auth/login", {
      email: "admin@storerating.com",
      password: "WrongPass@1",
    });
    assert("Wrong password rejected", r.status === 401);
  }

  console.log("\n=== 5. ADMIN: CREATE STORE OWNER ===");
  {
    const r = await req("POST", "/api/admin/users", {
      name: "Store Owner Test Account",
      email: "owner@test.com",
      password: "Owner@1234",
      address: "456 Owner Street, Owner City",
      role: "store_owner",
    }, adminToken);
    assert("Create store owner", r.status === 201 && r.data?.role === "store_owner", JSON.stringify(r.data));
    ownerUserId = r.data?.id || 0;
  }

  console.log("\n=== 6. ADMIN: CREATE STORE ===");
  {
    const r = await req("POST", "/api/admin/stores", {
      name: "Test Electronics Outlet",
      email: "store1@test.com",
      address: "789 Store Avenue, Commerce City",
      ownerId: ownerUserId,
    }, adminToken);
    assert("Create store", r.status === 201 && !!r.data?.id, JSON.stringify(r.data));
    storeId = r.data?.id || 0;
  }

  console.log("\n=== 7. NORMAL USER: SIGNUP ===");
  {
    const r = await req("POST", "/api/auth/signup", {
      name: "Normal User Test Account",
      email: "user@test.com",
      password: "User@12345",
      address: "321 User Lane, User Town",
    });
    assert("Normal user signup", r.status === 201 && r.data?.user?.role === "user", JSON.stringify(r.data));
    userToken = r.data?.token || "";
    normalUserId = r.data?.user?.id || 0;
  }

  console.log("\n=== 8. NORMAL USER: DUPLICATE SIGNUP ===");
  {
    const r = await req("POST", "/api/auth/signup", {
      name: "Normal User Test Account",
      email: "user@test.com",
      password: "User@12345",
      address: "321 User Lane, User Town",
    });
    assert("Duplicate email rejected", r.status === 409);
  }

  console.log("\n=== 9. NORMAL USER: LIST STORES ===");
  {
    const r = await req("GET", "/api/stores", undefined, userToken);
    assert("User can list stores", r.status === 200 && Array.isArray(r.data?.data), JSON.stringify(r.data));
    assert("Store appears in list", r.data?.data?.length >= 1);
  }

  console.log("\n=== 10. NORMAL USER: SUBMIT RATING ===");
  {
    const r = await req("POST", `/api/stores/${storeId}/rate`, { rating: 4 }, userToken);
    assert("Submit rating", r.status === 200 && r.data?.rating === 4, JSON.stringify(r.data));
  }

  console.log("\n=== 11. NORMAL USER: MODIFY RATING ===");
  {
    const r = await req("POST", `/api/stores/${storeId}/rate`, { rating: 5 }, userToken);
    assert("Modify rating (upsert)", r.status === 200 && r.data?.rating === 5, JSON.stringify(r.data));
  }

  console.log("\n=== 12. NORMAL USER: INVALID RATING ===");
  {
    const r = await req("POST", `/api/stores/${storeId}/rate`, { rating: 7 }, userToken);
    assert("Rating > 5 rejected", r.status === 400);
  }

  console.log("\n=== 13. NORMAL USER: SEARCH STORES ===");
  {
    const r = await req("GET", "/api/stores?name=electronics", undefined, userToken);
    assert("Search stores by name", r.status === 200 && r.data?.data?.length >= 1, JSON.stringify(r.data));
  }

  console.log("\n=== 14. NORMAL USER: STORES SHOW USER RATING ===");
  {
    const r = await req("GET", "/api/stores", undefined, userToken);
    const store = r.data?.data?.find((s: any) => s.id === storeId);
    assert("Store listing includes user_rating", store?.user_rating === 5, JSON.stringify(store));
    assert("Store listing includes overall_rating", parseFloat(store?.overall_rating) > 0, JSON.stringify(store));
  }

  console.log("\n=== 15. NORMAL USER: UPDATE PASSWORD ===");
  {
    const r = await req("PUT", "/api/auth/password", {
      currentPassword: "User@12345",
      newPassword: "User@67890",
    }, userToken);
    assert("Update password", r.status === 200, JSON.stringify(r.data));
  }

  console.log("\n=== 16. NORMAL USER: LOGIN WITH NEW PASSWORD ===");
  {
    const r = await req("POST", "/api/auth/login", {
      email: "user@test.com",
      password: "User@67890",
    });
    assert("Login with new password", r.status === 200 && !!r.data?.token);
    userToken = r.data?.token || userToken;
  }

  console.log("\n=== 17. STORE OWNER: LOGIN ===");
  {
    const r = await req("POST", "/api/auth/login", {
      email: "owner@test.com",
      password: "Owner@1234",
    });
    assert("Store owner login", r.status === 200 && r.data?.user?.role === "store_owner");
    ownerToken = r.data?.token || "";
  }

  console.log("\n=== 18. STORE OWNER: DASHBOARD ===");
  {
    const r = await req("GET", "/api/store-owner/dashboard", undefined, ownerToken);
    assert("Owner dashboard returns stores", r.status === 200 && Array.isArray(r.data?.stores));
    assert("Owner dashboard returns ratings", Array.isArray(r.data?.ratings));
    assert("Owner dashboard shows average rating", r.data?.averageRating === 5, `avg=${r.data?.averageRating}`);
  }

  console.log("\n=== 19. ADMIN: DASHBOARD ===");
  {
    const r = await req("GET", "/api/admin/dashboard", undefined, adminToken);
    assert("Admin dashboard stats", r.status === 200 && r.data?.totalUsers >= 3 && r.data?.totalStores >= 1 && r.data?.totalRatings >= 1, JSON.stringify(r.data));
  }

  console.log("\n=== 20. ADMIN: LIST USERS ===");
  {
    const r = await req("GET", "/api/admin/users", undefined, adminToken);
    assert("Admin list users", r.status === 200 && r.data?.data?.length >= 3);
  }

  console.log("\n=== 21. ADMIN: FILTER USERS BY ROLE ===");
  {
    const r = await req("GET", "/api/admin/users?role=store_owner", undefined, adminToken);
    assert("Filter by role", r.status === 200 && r.data?.data?.every((u: any) => u.role === "store_owner"), JSON.stringify(r.data));
  }

  console.log("\n=== 22. ADMIN: FILTER USERS BY NAME ===");
  {
    const r = await req("GET", "/api/admin/users?name=Normal", undefined, adminToken);
    assert("Filter by name", r.status === 200 && r.data?.data?.length >= 1);
  }

  console.log("\n=== 23. ADMIN: SORT USERS ===");
  {
    const r = await req("GET", "/api/admin/users?sortBy=name&order=asc", undefined, adminToken);
    assert("Sort users by name asc", r.status === 200 && r.data?.data?.length >= 1);
    const names = r.data?.data?.map((u: any) => u.name);
    const sorted = [...names].sort();
    assert("Names are sorted ascending", JSON.stringify(names) === JSON.stringify(sorted));
  }

  console.log("\n=== 24. ADMIN: USER DETAILS (STORE OWNER WITH RATING) ===");
  {
    const r = await req("GET", `/api/admin/users/${ownerUserId}`, undefined, adminToken);
    assert("Owner details includes rating", r.status === 200 && r.data?.rating !== null && r.data?.rating !== undefined, JSON.stringify(r.data));
  }

  console.log("\n=== 25. ADMIN: USER DETAILS (NORMAL USER, NO RATING) ===");
  {
    const r = await req("GET", `/api/admin/users/${normalUserId}`, undefined, adminToken);
    assert("Normal user details has no rating", r.status === 200 && r.data?.rating === null, JSON.stringify(r.data));
  }

  console.log("\n=== 26. ADMIN: LIST STORES ===");
  {
    const r = await req("GET", "/api/admin/stores", undefined, adminToken);
    assert("Admin list stores with rating", r.status === 200 && r.data?.data?.length >= 1);
    const store = r.data?.data?.find((s: any) => s.id === storeId);
    assert("Store has avg rating", parseFloat(store?.rating) > 0, JSON.stringify(store));
  }

  console.log("\n=== 27. AUTHORIZATION: USER CANNOT ACCESS ADMIN ===");
  {
    const r = await req("GET", "/api/admin/dashboard", undefined, userToken);
    assert("User blocked from admin routes", r.status === 403);
  }

  console.log("\n=== 28. AUTHORIZATION: OWNER CANNOT RATE STORES ===");
  {
    const r = await req("POST", `/api/stores/${storeId}/rate`, { rating: 3 }, ownerToken);
    assert("Owner blocked from rating", r.status === 403);
  }

  console.log("\n=== 29. AUTHORIZATION: NO TOKEN ===");
  {
    const r = await req("GET", "/api/admin/dashboard");
    assert("No token returns 401", r.status === 401);
  }

  console.log("\n=== 30. AUTHORIZATION: INVALID TOKEN ===");
  {
    const r = await req("GET", "/api/admin/dashboard", undefined, "invalidtoken123");
    assert("Invalid token returns 401", r.status === 401);
  }

  // ========= SUMMARY =========
  console.log("\n" + "=".repeat(50));
  console.log(`RESULTS: ${passed.length} passed, ${failed.length} failed out of ${passed.length + failed.length} tests`);
  if (failed.length > 0) {
    console.log("FAILED:");
    failed.forEach((f) => console.log(`  ❌ ${f}`));
  }
  console.log("=".repeat(50) + "\n");
}

run().catch(console.error);
