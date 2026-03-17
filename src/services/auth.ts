import { supabase } from '../supabaseClient';

export interface Login {
	email: string;
	password: string;
}

export interface Signup {
	email: string;
	password: string;
	displayName?: string;
}

export class AuthService {
	static signIn = async (credentials: Login) => {
		const { data, error } = await supabase.auth.signInWithPassword({
			email: credentials.email,
			password: credentials.password,
		});
		if (error) {
			console.error('Sign in error:', error.message);
			return { success: false, error: error.message };
		}
		return { success: true, data };
	};

	static signUp = async (credentials: Signup) => {
		const { data, error } = await supabase.auth.signUp({
			email: credentials.email,
			password: credentials.password,
			options: {
				data: {
					display_name: credentials.displayName || '',
				},
			},
		});
		if (error) {
			console.error('Sign up error:', error.message);
			return { success: false, error: error.message };
		}
		if (data?.user?.identities?.length === 0) {
			return { success: false, error: 'Email already exists.' };
		}
		return { success: true, data };
	};

	static signOut = async () => {
		const { error } = await supabase.auth.signOut();
		if (error) {
			console.error('Sign out error:', error.message);
			return { success: false, error: error.message };
		}
		return { success: true };
	};

	static getUser = async () => {
		const { data: { user }, error } = await supabase.auth.getUser();
		if (error) return { success: false, error: error.message };
		return { success: true, user };
	};

	static getSession = async () => {
		const { data: { session }, error } = await supabase.auth.getSession();
		if (error) return { success: false, error: error.message };
		return { success: true, session };
	};
}
