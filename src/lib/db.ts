import { supabase } from "./supabase";

// PGRST116: no such row. 22P02: the id is not a uuid.
export const isNotFoundError = (error: any) =>
  error?.code === "PGRST116" || error?.code === "22P02";

// ─── ADMIN SESSION ───────────────────────────────────────

export async function isAdmin(): Promise<boolean> {
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) return false;
  const { data, error } = await supabase.rpc("is_admin");
  if (error) throw error;
  return data === true;
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
}

// ─── BLOGS ───────────────────────────────────────────────

// Public lists (visibleOnly) leave out the post body; getBlogById loads it when a post is opened.
export async function getBlogs(visibleOnly = false): Promise<any[] | null> {
  let q = supabase
    .from("blogs")
    .select(
      visibleOnly
        ? "id, title, excerpt, author, tag, image, read_time, date, visible, pinned, created_at"
        : "*",
    )
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function getBlogById(id: string) {
  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createBlog(blog: Record<string, any>) {
  const { data, error } = await supabase
    .from("blogs")
    .insert(blog)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBlog(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("blogs")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBlog(id: string) {
  const { error } = await supabase.from("blogs").delete().eq("id", id);
  if (error) throw error;
}

// ─── NEWSLETTERS ─────────────────────────────────────────

export async function getNewsletters(visibleOnly = false) {
  let q = supabase
    .from("newsletters")
    .select("*")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function getNewsletterById(id: string) {
  const { data, error } = await supabase
    .from("newsletters")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function createNewsletter(newsletter: Record<string, any>) {
  const { data, error } = await supabase
    .from("newsletters")
    .insert(newsletter)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateNewsletter(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("newsletters")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNewsletter(id: string) {
  const { error } = await supabase.from("newsletters").delete().eq("id", id);
  if (error) throw error;
}

// ─── NEWSLETTER COMMENTS ─────────────────────────────────

export async function getNewsletterComments(newsletterId: string) {
  const { data, error } = await supabase
    .from("newsletter_comments")
    .select("*")
    .eq("newsletter_id", newsletterId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createNewsletterComment(comment: { newsletter_id: string; author_name: string; content: string }) {
  const { data, error } = await supabase
    .from("newsletter_comments")
    .insert(comment)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── EVENTS ──────────────────────────────────────────────

export async function getEvents(visibleOnly = false) {
  let q = supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function createEvent(event: Record<string, any>) {
  const { data, error } = await supabase
    .from("events")
    .insert(event)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEvent(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("events")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEvent(id: string) {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}

// ─── PROJECTS ────────────────────────────────────────────

export async function getProjects(visibleOnly = false) {
  let q = supabase
    .from("projects")
    .select("*")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function createProject(project: Record<string, any>) {
  const { data, error } = await supabase
    .from("projects")
    .insert(project)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProject(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}

// ─── MEMBERS ─────────────────────────────────────────────

export async function getMembers(visibleOnly = false) {
  let q = supabase
    .from("members")
    .select("*")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function createMember(member: Record<string, any>) {
  const { data, error } = await supabase
    .from("members")
    .insert(member)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMember(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("members")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMember(id: string) {
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw error;
}

// ─── MENTORS ─────────────────────────────────────────────

export async function getMentors(visibleOnly = false) {
  let q = supabase
    .from("mentors")
    .select("*")
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function createMentor(mentor: Record<string, any>) {
  const { data, error } = await supabase
    .from("mentors")
    .insert(mentor)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMentor(id: string, updates: Record<string, any>) {
  const { data, error } = await supabase
    .from("mentors")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMentor(id: string) {
  const { error } = await supabase.from("mentors").delete().eq("id", id);
  if (error) throw error;
}

// ─── GALLERY ─────────────────────────────────────────────

export async function getGallery(visibleOnly = false) {
  let q = supabase
    .from("gallery")
    .select("*")
    .order("created_at", { ascending: false });
  if (visibleOnly) q = q.eq("visible", true);
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function createGalleryImage(image: Record<string, any>) {
  const { data, error } = await supabase
    .from("gallery")
    .insert(image)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateGalleryImage(
  id: string,
  updates: Record<string, any>,
) {
  const { data, error } = await supabase
    .from("gallery")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteGalleryImage(id: string) {
  const { error } = await supabase.from("gallery").delete().eq("id", id);
  if (error) throw error;
}

// ─── APPLICATIONS ────────────────────────────────────────

export async function getApplications() {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getApplicationCount() {
  const { count, error } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true });
  if (error) throw error;
  return count || 0;
}

export async function getApplicationExports() {
  const { data, error } = await supabase
    .from("application_exports")
    .select("*")
    .order("exported_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createApplicationExport(
  exportRecord: Record<string, any>,
) {
  const { data, error } = await supabase
    .from("application_exports")
    .insert(exportRecord)
    .select()
    .single();
  if (error) {
    throw new Error(
      `Unable to save application export (${error.code || "unknown"}): ${error.message}`,
    );
  }
  return data;
}

export function subscribeToApplicationExports(onChange: () => void) {
  return supabase
    .channel("application-exports-realtime")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "application_exports" },
      onChange,
    )
    .subscribe();
}

export async function unsubscribeFromApplicationExports(channel: any) {
  await supabase.removeChannel(channel);
}

export async function createApplication(app: Record<string, any>) {
  // No .select(): applicants may submit an application but not read any back
  const { error } = await supabase.from("applications").insert(app);
  if (error) throw error;
}

export async function updateApplication(
  id: string,
  updates: Record<string, any>,
) {
  const { data, error } = await supabase
    .from("applications")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteApplication(id: string) {
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw error;
}

// ─── STORAGE ─────────────────────────────────────────────

export async function uploadFile(bucket: string, path: string, file: File) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: "31536000" });
  if (error) throw error;
  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);
  return urlData.publicUrl;
}

const MAX_IMAGE_SIZE = 1920;

// Shrinks a photo to MAX_IMAGE_SIZE and re-encodes it as WebP in the browser.
// Returns the file unchanged if it is animated/vector, or if the browser can't write WebP (Safari).
async function toWebp(file: File): Promise<File> {
  if (file.type === "image/gif" || file.type === "image/svg+xml") return file;
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.82),
  );
  if (blob?.type !== "image/webp") return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
    type: "image/webp",
  });
}

export async function uploadImage(folder: string, file: File) {
  const image = await toWebp(file);
  return uploadFile("images", `${folder}/${Date.now()}_${image.name}`, image);
}

// The resumes bucket is private, so stored links only work once signed.
// Returns stored link -> temporary link; links that can't be signed are left out.
export async function getResumeLinks(storedLinks: string[], expiresInSeconds: number) {
  const pathOf = (link: string) => decodeURIComponent(link.split("/resumes/")[1] ?? "");
  const links = storedLinks.filter(pathOf);
  if (!links.length) return new Map<string, string>();
  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrls(links.map(pathOf), expiresInSeconds);
  if (error) throw error;
  return new Map(
    data.flatMap((d, i) => (d.signedUrl ? [[links[i], d.signedUrl] as const] : [])),
  );
}

export async function deleteFile(bucket: string, path: string) {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
}

// ─── SUBSCRIBERS ─────────────────────────────────────────

export async function createSubscriber(email: string) {
  const { error } = await supabase
    .from("subscribers")
    .insert({ email });
  if (error) throw error;
  return true;
}
