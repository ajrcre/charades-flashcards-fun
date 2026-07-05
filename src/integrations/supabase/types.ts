// Types for the categories/words tables — see
// supabase/migrations/20260705120000_create_categories_and_words.sql
// Once this project is linked to a live Supabase project, these can be
// regenerated with `supabase gen types typescript --linked`.
/* eslint-disable @typescript-eslint/no-empty-object-type */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
	public: {
		Tables: {
			categories: {
				Row: {
					id: string;
					name: string;
					icon: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					name: string;
					icon: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					name?: string;
					icon?: string;
					created_at?: string;
				};
			};
			words: {
				Row: {
					id: string;
					text: string;
					category_id: string;
					difficulty: string;
					illustration: string | null;
					created_at: string;
				};
				Insert: {
					id?: string;
					text: string;
					category_id: string;
					difficulty: string;
					illustration?: string | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					text?: string;
					category_id?: string;
					difficulty?: string;
					illustration?: string | null;
					created_at?: string;
				};
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			[_ in never]: never;
		};
		Enums: {
			[_ in never]: never;
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
}
