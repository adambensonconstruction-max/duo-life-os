import { useState, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Heart, 
  LogOut, 
  Shield, 
  Download, 
  Upload, 
  FileJson, 
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { db } from '../db/database';
import { downloadExport, importData, exportFinanceCSV, downloadCSV } from '../utils/export';
import { useToast } from '../components/ui/Toast';
import type { AuthSession } from '../types';

interface ProfileProps {
  user: AuthSession;
  onLogout: () => void;
}

export default function Profile({ user, onLogout }: ProfileProps) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    imported: { tasks: number; habits: number; goals: number; incomes: number; expenses: number };
    errors: string[];
  } | null>(null);

  const dbUser = useLiveQuery(
    () => db.users.get(user.userId),
    [user.userId]
  );

  const taskCount = useLiveQuery(
    () => db.tasks.where('createdBy').equals(user.userId).count(),
    [user.userId]
  );

  const habitCount = useLiveQuery(
    () => db.habits.where('createdBy').equals(user.userId).count(),
    [user.userId]
  );

  const goalCount = useLiveQuery(
    () => db.goals.where('createdBy').equals(user.userId).count(),
    [user.userId]
  );

  const achievementCount = useLiveQuery(
    () => db.userAchievements.where('userId').equals(user.userId).count(),
    [user.userId]
  );

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadExport(user.userId);
      showToast('Data exported successfully!', 'success');
    } catch (error) {
      showToast('Export failed. Please try again.', 'error');
    }
    setIsExporting(false);
  };

  const handleExportCSV = async () => {
    try {
      const csv = await exportFinanceCSV(user.userId);
      downloadCSV(csv, `duo-life-os-finance-${new Date().toISOString().split('T')[0]}.csv`);
      showToast('Finance data exported as CSV!', 'success');
    } catch (error) {
      showToast('Export failed. Please try again.', 'error');
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const result = await importData(user.userId, text);
      setImportResult(result);
      setShowImportModal(true);
      
      if (result.success) {
        showToast(`Imported ${result.imported.tasks + result.imported.habits + result.imported.goals} items!`, 'success');
      } else {
        showToast('Import completed with errors.', 'error');
      }
    } catch (error) {
      showToast('Import failed. Invalid file format.', 'error');
    }
    setIsImporting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-text">Profile</h1>

      {/* User info */}
      <Card>
        <div className="flex items-center gap-4">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="w-16 h-16 bg-gradient-to-br from-primary to-violet-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary/20"
          >
            {user.name.charAt(0).toUpperCase()}
          </motion.div>
          <div>
            <h2 className="text-lg font-bold text-text">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            {dbUser?.createdAt && (
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Joined{' '}
                {new Date(dbUser.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <motion.p 
              key={taskCount}
              initial={{ scale: 1.2, color: '#4F46E5' }}
              animate={{ scale: 1, color: '#1E293B' }}
              className="text-2xl font-bold text-primary"
            >
              {taskCount ?? 0}
            </motion.p>
            <p className="text-xs text-slate-500">Tasks</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <motion.p 
              key={habitCount}
              initial={{ scale: 1.2, color: '#F97316' }}
              animate={{ scale: 1, color: '#1E293B' }}
              className="text-2xl font-bold text-secondary"
            >
              {habitCount ?? 0}
            </motion.p>
            <p className="text-xs text-slate-500">Habits</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <motion.p 
              key={goalCount}
              initial={{ scale: 1.2, color: '#7C3AED' }}
              animate={{ scale: 1, color: '#1E293B' }}
              className="text-2xl font-bold text-violet-600"
            >
              {goalCount ?? 0}
            </motion.p>
            <p className="text-xs text-slate-500">Goals</p>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <motion.p 
              key={achievementCount}
              initial={{ scale: 1.2, color: '#F59E0B' }}
              animate={{ scale: 1, color: '#1E293B' }}
              className="text-2xl font-bold text-amber-500"
            >
              {achievementCount ?? 0}
            </motion.p>
            <p className="text-xs text-slate-500">Achievements</p>
          </div>
        </Card>
      </div>

      {/* Partner section */}
      <Card>
        <CardHeader
          title="Partner"
          subtitle={
            dbUser?.partnerId
              ? 'Connected'
              : 'Invite your partner to share goals and tasks'
          }
        />

        {!dbUser?.partnerId && (
          <div className="text-center py-6">
            <motion.div 
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-3"
            >
              <Heart className="w-7 h-7 text-rose-300" />
            </motion.div>
            <p className="text-sm text-slate-400 mb-4 max-w-xs mx-auto">
              DUO LIFE OS is better together. Invite your partner to sync tasks,
              goals, and finances.
            </p>
            <Button variant="secondary" size="sm">
              <Heart className="w-4 h-4" />
              Invite Partner
            </Button>
          </div>
        )}
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader title="Data Management" />
        <div className="space-y-3">
          <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExport}
            disabled={isExporting}
            className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-left disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
            ) : (
              <FileJson className="w-5 h-5 text-slate-400" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Export All Data</p>
              <p className="text-xs text-slate-400">Download JSON backup</p>
            </div>
            <Download className="w-4 h-4 text-slate-400" />
          </motion.button>

          <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportCSV}
            className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-left"
          >
            <FileSpreadsheet className="w-5 h-5 text-slate-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Export Finance CSV</p>
              <p className="text-xs text-slate-400">For Excel or Google Sheets</p>
            </div>
            <Download className="w-4 h-4 text-slate-400" />
          </motion.button>

          <motion.button
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors text-left disabled:opacity-50"
          >
            {isImporting ? (
              <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
            ) : (
              <Upload className="w-5 h-5 text-slate-400" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Import Data</p>
              <p className="text-xs text-slate-400">Restore from backup</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </motion.button>
        </div>
      </Card>

      {/* Privacy */}
      <Card padding="none">
        <div className="divide-y divide-slate-50">
          <div className="flex items-center gap-3 px-6 py-4">
            <Shield className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-sm font-medium text-text">Privacy First</p>
              <p className="text-xs text-slate-400">
                All data stays on your device. No cloud, no tracking.
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ backgroundColor: 'rgba(254, 226, 226, 0.5)' }}
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-6 py-4 transition-colors text-left"
          >
            <LogOut className="w-5 h-5 text-red-400" />
            <div>
              <p className="text-sm font-medium text-red-600">Sign Out</p>
              <p className="text-xs text-red-400">
                You can sign back in anytime
              </p>
            </div>
          </motion.button>
        </div>
      </Card>

      <p className="text-center text-xs text-slate-300">
        DUO LIFE OS v1.0.0 · Made with ❤️ in Los Angeles
      </p>

      {/* Import Result Modal */}
      <AnimatePresence>
        {showImportModal && importResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowImportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-4">
                {importResult.success ? (
                  <CheckCircle className="w-12 h-12 text-success mx-auto" />
                ) : (
                  <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                )}
                <h3 className="text-lg font-bold mt-3">
                  {importResult.success ? 'Import Successful!' : 'Import Completed'}
                </h3>
              </div>

              <div className="space-y-2 mb-4">
                {importResult.imported.tasks > 0 && (
                  <p className="text-sm text-slate-600">✓ {importResult.imported.tasks} tasks</p>
                )}
                {importResult.imported.habits > 0 && (
                  <p className="text-sm text-slate-600">✓ {importResult.imported.habits} habits</p>
                )}
                {importResult.imported.goals > 0 && (
                  <p className="text-sm text-slate-600">✓ {importResult.imported.goals} goals</p>
                )}
                {importResult.imported.incomes > 0 && (
                  <p className="text-sm text-slate-600">✓ {importResult.imported.incomes} incomes</p>
                )}
                {importResult.imported.expenses > 0 && (
                  <p className="text-sm text-slate-600">✓ {importResult.imported.expenses} expenses</p>
                )}
              </div>

              {importResult.errors.length > 0 && (
                <div className="bg-red-50 rounded-lg p-3 mb-4">
                  <p className="text-xs text-red-600">{importResult.errors[0]}</p>
                </div>
              )}

              <Button onClick={() => setShowImportModal(false)} fullWidth>
                Done
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
