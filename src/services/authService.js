import { supabase } from "../lib/supabase";

export async function loginGuru(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
    });
    if (error) throw error;
    return data;
}

export async function logoutGuru() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

export async function getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
}

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
}

export function onAuthStateChange(callback) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        callback(session);
    });
    return () => data.subscription.unsubscribe();
}

export async function updateGuruProfile(namaBaru) {
    const { data, error } = await supabase.auth.updateUser({
        data: { full_name: String(namaBaru || "").trim() },
    });
    if (error) throw error;
    return data.user;
}

export async function updateGuruPassword(passwordBaru) {
    const { data, error } = await supabase.auth.updateUser({
        password: String(passwordBaru || ""),
    });
    if (error) throw error;
    return data.user;
}
