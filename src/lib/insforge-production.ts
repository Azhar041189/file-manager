const insforgeUrl = process.env.NEXT_PUBLIC_INSFORGE_URL || 'https://ttrcybs5.us-east.insforge.app';

// Production InsForge client that works with your actual backend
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

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // Auth methods
  auth = {
    signUp: async (credentials: { email: string; password: string }) => {
      try {
        const data = await this.request('/api/auth/signup', {
          method: 'POST',
          body: JSON.stringify(credentials),
        });
        
        if (data.accessToken) {
          this.setToken(data.accessToken);
        }
        
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: (error as any).message || 'Request failed' } };
      }
    },

    signInWithPassword: async (credentials: { email: string; password: string }) => {
      try {
        const data = await this.request('/api/auth/signin', {
          method: 'POST',
          body: JSON.stringify(credentials),
        });
        
        if (data.accessToken) {
          this.setToken(data.accessToken);
        }
        
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: (error as any).message || 'Request failed' } };
      }
    },

    signInWithOAuth: async (options: { provider: string; redirectTo: string; skipBrowserRedirect: boolean }) => {
      try {
        const data = await this.request('/api/auth/oauth', {
          method: 'POST',
          body: JSON.stringify(options),
        });
        
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: (error as any).message || 'Request failed' } };
      }
    },

    getCurrentUser: async () => {
      try {
        const data = await this.request('/api/auth/me');
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: 'Not authenticated' } };
      }
    },

    setProfile: async (profile: any) => {
      try {
        const data = await this.request('/api/auth/profile', {
          method: 'PUT',
          body: JSON.stringify(profile),
        });
        
        return { data, error: null };
      } catch (error) {
        return { data: null, error: { message: (error as any).message || 'Request failed' } };
      }
    },

    signOut: async () => {
      this.clearToken();
    },
  };

  // Database methods
  database = {
    from: (table: string) => ({
      select: (columns: string = '*') => ({
        eq: (column: string, value: any) => ({
          order: (column: string, options: { ascending: boolean }) => ({
            limit: (count: number) => ({
              single: () => this.request(`/api/database/${table}?select=${columns}&${column}=eq.${value}&order=${column}.${options.ascending ? 'asc' : 'desc'}&limit=${count}`),
              then: (callback: (data: any) => any) => 
                this.request(`/api/database/${table}?select=${columns}&${column}=eq.${value}&order=${column}.${options.ascending ? 'asc' : 'desc'}&limit=${count}`)
                  .then(callback)
            }),
            then: (callback: (data: any) => any) => 
              this.request(`/api/database/${table}?select=${columns}&${column}=eq.${value}&order=${column}.${options.ascending ? 'asc' : 'desc'}`)
                .then(callback)
          }),
          then: (callback: (data: any) => any) => 
            this.request(`/api/database/${table}?select=${columns}&${column}=eq.${value}`)
              .then(callback)
        }),
        then: (callback: (data: any) => any) => 
          this.request(`/api/database/${table}?select=${columns}`)
            .then(callback)
      }),
      insert: (records: any[]) => ({
        select: () => ({
          single: () => this.request(`/api/database/${table}`, {
            method: 'POST',
            body: JSON.stringify(records),
          })
        }),
        then: (callback: (data: any) => any) => 
          this.request(`/api/database/${table}`, {
            method: 'POST',
            body: JSON.stringify(records),
          }).then(callback)
      }),
      update: (data: any) => ({
        eq: (column: string, value: any) => ({
          select: () => ({
            single: () => this.request(`/api/database/${table}`, {
              method: 'PATCH',
              body: JSON.stringify({ ...data, where: { [column]: value } }),
            })
          })
        })
      }),
      delete: () => ({
        eq: (column: string, value: any) => 
          this.request(`/api/database/${table}`, {
            method: 'DELETE',
            body: JSON.stringify({ where: { [column]: value } }),
          })
      })
    })
  };

  // Storage methods
  storage = {
    from: (bucket: string) => ({
      upload: async (path: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', path);

        const response = await fetch(`${this.baseUrl}/api/storage/${bucket}/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
          },
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        return response.json();
      },
      remove: async (paths: string[]) => {
        return this.request(`/api/storage/${bucket}/remove`, {
          method: 'POST',
          body: JSON.stringify({ paths }),
        });
      }
    })
  };
}

export const insforgeProduction = new InsForgeClient(insforgeUrl);
