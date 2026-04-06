export type UserPublic = {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
};

export type KudosItem = {
  id: string;
  from_user: UserPublic;
  to_user: UserPublic;
  message: string;
  created_at: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  avatarUrl: string | null;
};
