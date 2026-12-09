export const projectId = "bqtzxoteoucvioxqgfpc"
export const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxdHp4b3Rlb3VjdmlveHFnZnBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NjYwMDIsImV4cCI6MjA4ODM0MjAwMn0.WtWmz2qJ2NNMx7LHnkrYnJqR9b8cC-IDTVyKaWs9Ta4"
export const supabaseUrl = `https://${projectId}.supabase.co`
export const edgeFnBase = `${supabaseUrl}/functions/v1/make-server-d1fbc049`
export const authHeader = { Authorization: `Bearer ${publicAnonKey}` }
export const supabase = null as any
