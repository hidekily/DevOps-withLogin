import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://khlxzhkthskuxzdtlmlp.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtobHh6aGt0aHNrdXh6ZHRsbWxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA2MDc5MjYsImV4cCI6MjA3NjE4MzkyNn0.rn2lcg6Fwls3MV5A9xWpNQdkH3naF9p8WW4xsyYkgQA' 

export const supabase = createClient(supabaseUrl, supabaseKey)