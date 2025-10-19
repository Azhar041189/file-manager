const insforgeUrl = process.env.NEXT_PUBLIC_INSFORGE_URL || 'https://ttrcybs5.us-east.insforge.app';

// Mock InsForge client for development
// In production, this would connect to your actual InsForge backend
class InsForgeClient {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.loadToken();
  }

  private loadToken() {
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('insforge_token');
    }
  }

  private setToken(token: string) {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('insforge_token', token);
    }
  }

  private clearToken() {
    this.accessToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('insforge_token');
    }
  }

  // Mock auth methods for development
  auth = {
    signUp: async (credentials: { email: string; password: string }) => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful signup
      const mockUser = {
        user: {
          id: 'mock-user-id',
          email: credentials.email,
          role: 'user'
        },
        accessToken: 'mock-token-' + Date.now()
      };
      
      this.setToken(mockUser.accessToken);
      return { data: mockUser, error: null };
    },

    signInWithPassword: async (credentials: { email: string; password: string }) => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful signin
      const mockUser = {
        user: {
          id: 'mock-user-id',
          email: credentials.email,
          role: 'user'
        },
        accessToken: 'mock-token-' + Date.now()
      };
      
      this.setToken(mockUser.accessToken);
      return { data: mockUser, error: null };
    },

    signInWithOAuth: async (options: { provider: string; redirectTo: string; skipBrowserRedirect: boolean }) => {
      // Simulate OAuth redirect
      if (options.provider === 'google') {
        window.location.href = 'https://accounts.google.com/oauth/authorize?client_id=mock&redirect_uri=' + encodeURIComponent(options.redirectTo);
      } else if (options.provider === 'github') {
        window.location.href = 'https://github.com/login/oauth/authorize?client_id=mock&redirect_uri=' + encodeURIComponent(options.redirectTo);
      }
      
      return { data: { url: 'mock-oauth-url' }, error: null };
    },

    getCurrentUser: async () => {
      if (!this.accessToken) {
        return { data: null, error: { message: 'Not authenticated' } };
      }
      
      // Mock user data
      const mockUser = {
        user: {
          id: 'mock-user-id',
          email: 'user@example.com',
          role: 'user'
        },
        profile: {
          id: 'mock-user-id',
          nickname: 'Test User',
          bio: 'Test bio',
          avatar_url: null
        }
      };
      
      return { data: mockUser, error: null };
    },

    setProfile: async (profile: any) => {
      // Mock profile update
      return { data: profile, error: null };
    },

    signOut: async () => {
      this.clearToken();
    },
  };

  // Mock database methods
  database = {
    from: (table: string) => ({
      select: (columns: string = '*') => ({
        eq: (column: string, value: any) => ({
          eq: (column2: string, value2: any) => ({
            single: () => Promise.resolve({ 
              data: {
                id: 'mock-file-id', 
                filename: 'mock-file.txt',
                share_token: 'mock-token',
                is_public: true,
                original_name: 'test-file.txt',
                file_size: 1024,
                mime_type: 'text/plain',
                storage_url: 'https://example.com/file.txt',
                storage_key: 'mock-key',
                user_id: 'mock-user-id',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              },
              error: null
            })
          }),
          order: (column: string, options: { ascending: boolean }) => ({
            limit: (count: number) => ({
              single: () => Promise.resolve({ id: 'mock-file-id', filename: 'mock-file.txt' }),
              then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
            }),
            then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
          }),
          then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
        }),
        order: (column: string, options: { ascending: boolean }) => ({
          limit: (count: number) => ({
            single: () => Promise.resolve({ id: 'mock-file-id', filename: 'mock-file.txt' }),
            then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
          }),
          then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
        }),
        then: (callback: (data: any) => any) => Promise.resolve([]).then(callback)
      }),
      insert: (records: any[]) => ({
        select: () => ({
          single: () => Promise.resolve(records[0])
        }),
        then: (callback: (data: any) => any) => Promise.resolve(records).then(callback)
      }),
      update: (data: any) => ({
        eq: (column: string, value: any) => ({
          eq: (column2: string, value2: any) => ({
            select: () => ({
              single: () => Promise.resolve({ data: data, error: null })
            })
          })
        })
      }),
      delete: () => ({
        eq: (column: string, value: any) => ({
          eq: (column2: string, value2: any) => Promise.resolve({ data: {}, error: null })
        })
      })
    })
  };

  // Mock storage methods
  storage = {
    from: (bucket: string) => ({
      upload: async (path: string, file: File) => {
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Mock successful upload
        return {
          data: {
            url: `${this.baseUrl}/api/storage/${bucket}/objects/${path}`,
            key: path
          },
          error: null
        };
      },
      remove: async (paths: string[]) => {
        return Promise.resolve({ data: {}, error: null });
      }
    })
  };
}

export const insforge = new InsForgeClient(insforgeUrl);

export type FileRecord = {
  id: string;
  user_id: string;
  filename: string;
  original_name: string;
  file_size: number;
  mime_type: string;
  storage_url: string;
  storage_key: string;
  share_token: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: string;
  email: string;
  role: string;
};

export type Profile = {
  id: string;
  nickname?: string;
  bio?: string;
  avatar_url?: string | null;
};
