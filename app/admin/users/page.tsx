'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, Loader2, Shield, Plus } from 'lucide-react';
import { usersApi, tutorsApi } from '@/lib/api';
import { User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [tutorForm, setTutorForm] = useState({
    name: '',
    email: '',
    password: '',
    bio: ''
  });

  const { data: users = [], isLoading: loading, isError } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  const createTutorMutation = useMutation({
    mutationFn: tutorsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['tutors'] });
      setIsCreateDialogOpen(false);
      setTutorForm({ name: '', email: '', password: '', bio: '' });
    },
    onError: (error) => {
      console.error('Failed to create tutor:', error);
    }
  });

  const getUserRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN': return <Badge variant="destructive">Admin</Badge>;
      case 'TUTOR': return <Badge variant="secondary">Tutor</Badge>;
      default: return <Badge variant="outline">Student</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    return status === 'ACTIVE' ? <Badge variant="default" className="bg-green-500">Active</Badge> : <Badge variant="outline">Inactive</Badge>;
  };

  const handleCreateTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorForm.name || !tutorForm.email || !tutorForm.password) return;

    createTutorMutation.mutate(tutorForm);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Users Management</h1>
          <p className="text-muted-foreground mt-1">View and manage platform users</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Tutor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Tutor</DialogTitle>
              <DialogDescription>
                Add a new tutor to the platform. They will be able to log in with the provided credentials.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTutor}>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Full Name</label>
                  <Input
                    value={tutorForm.name}
                    onChange={(e) => setTutorForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={tutorForm.email}
                    onChange={(e) => setTutorForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Password</label>
                  <Input
                    type="password"
                    value={tutorForm.password}
                    onChange={(e) => setTutorForm(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Secure password"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Bio (Optional)</label>
                  <Input
                    value={tutorForm.bio}
                    onChange={(e) => setTutorForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Brief description of the tutor's expertise..."
                  />
                </div>
              </div>
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createTutorMutation.isPending}>
                  {createTutorMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Tutor
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Users ({users.length})
          </CardTitle>
          <CardDescription>Registered users on the platform</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-muted rounded" />)}
            </div>
          ) : users.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-4 text-left font-medium">Name</th>
                    <th className="p-4 text-left font-medium">Email</th>
                    <th className="p-4 text-left font-medium">Role</th>
                    <th className="p-4 text-left font-medium">Status</th>
                    <th className="p-4 text-left font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-t">
                      <td className="p-4 font-medium">{user.name}</td>
                      <td className="p-4">{user.email}</td>
                      <td className="p-4">{getUserRoleBadge(user.role || 'STUDENT')}</td>
                      <td className="p-4">{getStatusBadge(user.status || 'ACTIVE')}</td>
                      <td className="p-4 text-muted-foreground">{user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : 'Unknown'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No users yet</h3>
              <p className="text-muted-foreground">Users will appear here once they register</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
