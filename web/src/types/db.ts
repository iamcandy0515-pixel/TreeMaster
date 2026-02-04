export type TreeStatus = 'published' | 'draft' | 'archived';
export type SectionType = 'leaf' | 'bark' | 'flower' | 'fruit' | 'winter_bud';

export interface Tree {
  id: string; // UUID
  name: string;
  scientific_name: string | null;
  main_image_url: string | null;
  description: string | null;
  status: TreeStatus;
  view_count: number;
  distractor_1: string | null;
  distractor_2: string | null;
  created_at: string;
  updated_at: string;
  is_locked?: boolean;
}

export interface TreeSection {
  id: string; // UUID
  tree_id: string;
  section_type: SectionType;
  image_url: string | null;
  content: string | null;
  is_enabled: boolean;
  created_at: string;
}

// Frontend utility type combining Tree and its Sections
export interface TreeDetail extends Tree {
  sections: {
    [key in SectionType]?: Partial<TreeSection>;
  };
}

export interface User {
  id: string; // UUID
  phone: string;
  name: string | null;
  email: string | null;
  level: number;
  points: number;
  last_login_at: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface UserProgress {
  id: string;
  user_id: string;
  tree_id: string;
  is_studied: boolean;
  quiz_correct: boolean;
  studied_at: string;
}

export interface TreeHistory {
  id: string;
  tree_id: string;
  old_data: Partial<Tree>;
  new_data: Partial<Tree>;
  change_reason: string;
  created_at: string;
}

export interface ConfusionGroup {
  id: string;
  title: string;
  description: string | null;
  preview_img: string | null;
  created_at: string;
  updated_at: string;
  // UI-only computed fields
  memberCount?: number;
  treeNames?: string[];
  trees?: any[];
  tips?: ExpertTip[];
}

export interface ExpertTip {
  id: string;
  group_id: string;
  title: string;
  content: string;
  sort_order: number;
  created_at: string;
}
