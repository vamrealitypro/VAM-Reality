import { setUserRole } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type Profile = {
  id: string;
  email: string | null;
  role: "user" | "admin";
};

export default async function AdminUsersPage({
  searchParams
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: currentProfile, error: currentProfileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (currentProfileError || currentProfile?.role !== "admin") {
    redirect("/admin");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,role")
    .order("email", { ascending: true });
  const profiles = (data ?? []) as Profile[];

  const statusMessage =
    params.saved === "role"
      ? "User role updated."
      : params.error === "invalid"
        ? "Choose a valid user and role."
        : params.error === "permission"
          ? "Your account does not have permission to assign roles."
          : params.error === "last-admin"
            ? "The final administrator cannot be changed to a user."
            : params.error === "save"
              ? "The role could not be updated. Check the database migration and permissions."
              : "";

  return (
    <div className="admin-users-page">
      <header className="admin-users-heading">
        <div>
          <p>Access control</p>
          <h1>User roles</h1>
          <span>Assign administrator or standard-user access to existing VAM accounts.</span>
        </div>
      </header>

      {statusMessage && (
        <p
          className={`admin-users-status${params.error ? " error" : ""}`}
          role={params.error ? "alert" : "status"}
        >
          {statusMessage}
        </p>
      )}

      {error && (
        <p className="admin-users-status error" role="alert">
          User roles could not be loaded. Confirm the profile migration is applied.
        </p>
      )}

      {!error && profiles.length === 0 && (
        <p className="admin-users-empty">No user profiles are available.</p>
      )}

      {!error && profiles.length > 0 && (
        <div className="admin-users-table-wrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => (
                <tr key={profile.id}>
                  <td>
                    <strong>{profile.email || "Email unavailable"}</strong>
                    <small>{profile.id}</small>
                  </td>
                  <td>
                    <span className={`admin-users-role ${profile.role}`}>
                      {profile.role === "admin" ? "Administrator" : "User"}
                    </span>
                  </td>
                  <td>
                    <form action={setUserRole} className="admin-users-role-form">
                      <input type="hidden" name="user_id" value={profile.id} />
                      <label>
                        <span className="sr-only">Role for {profile.email || profile.id}</span>
                        <select name="role" defaultValue={profile.role}>
                          <option value="user">User</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </label>
                      <button type="submit">Save role</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
