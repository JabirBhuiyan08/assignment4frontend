'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Users,
  Loader2,
  Plus,
  Search,
  X,
  UserCheck,
  GraduationCap,
  ShieldCheck,
  ArrowUpDown,
} from 'lucide-react';
import { usersApi, tutorsApi } from '@/lib/api';
import { User } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function AdminUsersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortField, setSortField] = useState<'name' | 'createdAt'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [tutorForm, setTutorForm] = useState({
    name: '',
    email: '',
    password: '',
    bio: '',
  });

  const { data: users = [], isLoading: loading } = useQuery({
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
  });

  // Filtered & sorted users
  const filteredUsers = useMemo(() => {
    let result = [...users];

    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    // Role filter
    if (roleFilter) {
      result = result.filter((u) => (u.role || 'STUDENT') === roleFilter);
    }

    // Status filter
    if (statusFilter) {
      result = result.filter((u) => (u.status || 'ACTIVE') === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = (a.name || '').localeCompare(b.name || '');
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [users, search, roleFilter, statusFilter, sortField, sortDir]);

  // Stats
  const stats = useMemo(() => {
    const total = users.length;
    const students = users.filter((u) => (u.role || 'STUDENT') === 'STUDENT').length;
    const tutors = users.filter((u) => u.role === 'TUTOR').length;
    const admins = users.filter((u) => u.role === 'ADMIN').length;
    return { total, students, tutors, admins };
  }, [users]);

  const toggleSort = (field: 'name' | 'createdAt') => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const hasActiveFilters = search || roleFilter || statusFilter;

  const clearFilters = () => {
    setSearch('');
    setRoleFilter('');
    setStatusFilter('');
  };

  const handleCreateTutor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorForm.name || !tutorForm.email || !tutorForm.password) return;
    createTutorMutation.mutate(tutorForm);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Badge variant="destructive">Admin</Badge>;
      case 'TUTOR':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400">Tutor</Badge>;
      default:
        return <Badge variant="outline">Student</Badge>;
    }
  };

  const getStatusDot = (status: string) => {
    const isActive = status === 'ACTIVE';
    return (
      <span className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            isActive ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
        <span className="text-sm">{isActive ? 'Active' : 'Inactive'}</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Users
              </h1>
              <p className="mt-1 text-muted-foreground">
                Manage all registered users on the platform.
              </p>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Tutor
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Tutor</DialogTitle>
                  <DialogDescription>
                    Add a new tutor to the platform. They&apos;ll be able to log in with the provided credentials.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateTutor} className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input
                      value={tutorForm.name}
                      onChange={(e) => setTutorForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      value={tutorForm.email}
                      onChange={(e) => setTutorForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <Input
                      type="password"
                      value={tutorForm.password}
                      onChange={(e) => setTutorForm((prev) => ({ ...prev, password: e.target.value }))}
                      placeholder="Secure password"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bio (Optional)</label>
                    <Input
                      value={tutorForm.bio}
                      onChange={(e) => setTutorForm((prev) => ({ ...prev, bio: e.target.value }))}
                      placeholder="Brief description of expertise..."
                    />
                  </div>
                  {createTutorMutation.isError && (
                    <p className="text-sm text-destructive">
                      Failed to create tutor. Please try again.
                    </p>
                  )}
                  <DialogFooter className="pt-2">
                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createTutorMutation.isPending}>
                      {createTutorMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Tutor
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => { setRoleFilter(''); }}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => setRoleFilter('STUDENT')}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <GraduationCap className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.students}</p>
                <p className="text-xs text-muted-foreground">Students</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => setRoleFilter('TUTOR')}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.tutors}</p>
                <p className="text-xs text-muted-foreground">Tutors</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => setRoleFilter('ADMIN')}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.admins}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Roles</option>
            <option value="STUDENT">Students</option>
            <option value="TUTOR">Tutors</option>
            <option value="ADMIN">Admins</option>
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear filters
            </button>
          )}

          <span className="text-sm text-muted-foreground ml-auto">
            {filteredUsers.length} of {users.length} users
          </span>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="h-9 w-9 rounded-full bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/4" />
                      <div className="h-3 bg-muted rounded w-1/3" />
                    </div>
                    <div className="h-5 w-16 bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : filteredUsers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                        <button
                          onClick={() => toggleSort('name')}
                          className="flex items-center gap-1 hover:text-foreground transition-colors"
                        >
                          User
                          <ArrowUpDown className="h-3.5 w-3.5" />
                        </button>
                      </th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden md:table-cell">
                        Email
                      </th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                        Role
                      </th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden sm:table-cell">
                        Status
                      </th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground hidden lg:table-cell">
                        <button
                          onClick={() => toggleSort('createdAt')}
                          className="flex items-center gap-1 hover:text-foreground transition-colors"
                        >
                          Joined
                          <ArrowUpDown className="h-3.5 w-3.5" />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr
                        key={u.id}
                        className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-sm font-medium text-primary">
                                {u.name?.charAt(0).toUpperCase() || u.email.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {u.name || 'Unnamed'}
                              </p>
                              <p className="text-sm text-muted-foreground truncate md:hidden">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground hidden md:table-cell">
                          {u.email}
                        </td>
                        <td className="p-4">
                          {getRoleBadge(u.role || 'STUDENT')}
                        </td>
                        <td className="p-4 hidden sm:table-cell">
                          {getStatusDot(u.status || 'ACTIVE')}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground hidden lg:table-cell">
                          {u.createdAt
                            ? format(new Date(u.createdAt), 'MMM d, yyyy')
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">No users found</h3>
                <p className="text-muted-foreground text-sm max-w-sm">
                  {users.length === 0
                    ? 'Users will appear here once they register on the platform.'
                    : 'No users match your current filters. Try adjusting your search.'}
                </p>
                {hasActiveFilters && (
                  <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
