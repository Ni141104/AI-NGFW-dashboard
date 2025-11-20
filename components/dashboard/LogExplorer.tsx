'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LogEntry } from '@/types';
import { getLogs } from '@/lib/api';
import { FileText, Search, Download, Calendar } from 'lucide-react';

export default function LogExplorer() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  useEffect(() => {
    const allLogs = getLogs(50);
    setLogs(allLogs);
    setFilteredLogs(allLogs);
    
    const interval = setInterval(() => {
      const newLogs = getLogs(50);
      setLogs(newLogs);
      setFilteredLogs(newLogs);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (searchTerm === '') {
      setFilteredLogs(logs);
    } else {
      const filtered = logs.filter(log =>
        log.sourceIp.includes(searchTerm) ||
        log.destinationIp.includes(searchTerm) ||
        log.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.mitreTTP && log.mitreTTP.includes(searchTerm))
      );
      setFilteredLogs(filtered);
    }
  }, [searchTerm, logs]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
      month: 'short',
      day: '2-digit',
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'ALLOW':
        return 'text-cyber-green bg-cyber-green/10';
      case 'BLOCK':
        return 'text-cyber-pink bg-cyber-pink/10';
      case 'QUARANTINE':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'REDIRECT':
        return 'text-cyber-purple bg-cyber-purple/10';
      default:
        return 'text-cyber-blue bg-cyber-blue/10';
    }
  };

  const downloadCSV = () => {
    const headers = ['Timestamp', 'Event Type', 'Source IP', 'Destination IP', 'Action', 'Confidence', 'MITRE TTP'];
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.eventType,
        log.sourceIp,
        log.destinationIp,
        log.action,
        (log.confidence * 100).toFixed(1) + '%',
        log.mitreTTP || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `firewall-logs-${new Date().toISOString()}.csv`;
    a.click();
  };

  const downloadJSON = () => {
    const jsonContent = JSON.stringify(filteredLogs, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `firewall-logs-${new Date().toISOString()}.json`;
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.8 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-blue">
            <FileText className="w-5 h-5" />
            Log Explorer (SIEM)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by IP, event type, action, or MITRE TTP..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-black/20 border-cyber-blue/30 focus:border-cyber-blue"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadCSV}
              className="border-cyber-blue/30 hover:bg-cyber-blue/10"
            >
              <Download className="w-4 h-4 mr-2" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadJSON}
              className="border-cyber-blue/30 hover:bg-cyber-blue/10"
            >
              <Download className="w-4 h-4 mr-2" />
              JSON
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-cyber-blue/30">
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Source IP</TableHead>
                  <TableHead>Destination IP</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>MITRE TTP</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.slice(0, 20).map((log, index) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.02 }}
                    className="border-cyber-blue/20 hover:bg-cyber-blue/5 transition-colors cursor-pointer"
                    onClick={() => setSelectedLog(log)}
                  >
                    <TableCell className="font-mono text-xs">
                      {formatTime(log.timestamp)}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-1 rounded bg-cyber-blue/20 text-cyber-blue">
                        {log.eventType}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {log.sourceIp}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {log.destinationIp}
                    </TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded font-bold ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono">
                      {(log.confidence * 100).toFixed(1)}%
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {log.mitreTTP || '-'}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="text-cyber-blue hover:text-cyber-blue hover:bg-cyber-blue/10"
                      >
                        View
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>

          {selectedLog && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedLog(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#0f172a] border border-cyber-blue/30 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-cyber-blue">Raw Log Data</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedLog(null)}
                    className="text-muted-foreground hover:text-white"
                  >
                    ✕
                  </Button>
                </div>
                <pre className="bg-black/40 p-4 rounded-lg overflow-x-auto text-xs font-mono text-cyber-green">
                  {JSON.stringify({ ...selectedLog, rawLog: selectedLog.rawLog }, null, 2)}
                </pre>
              </motion.div>
            </motion.div>
          )}

          <div className="mt-4 text-center text-xs text-muted-foreground">
            Showing {filteredLogs.slice(0, 20).length} of {filteredLogs.length} logs
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
