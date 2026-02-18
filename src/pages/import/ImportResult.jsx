/**
 * ImportResult - Reusable import result display
 *
 * Shows import summary with counts for imported, skipped, and rejected records.
 * Displays detailed error tables for rejected rows.
 */
import React from 'react';
import {
  CheckCircle, XCircle, Info, X,
} from 'lucide-react';
import {
  Card, CardContent,
  Stack, Flex, Inline,
  Text, Strong, Caption,
  Badge,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  IconButton,
} from '../../components/ui';

export default function ImportResult({ result, onClose }) {
  if (!result) return null;

  return (
    <Card className={result.success ? 'bg-emerald-50/50' : 'bg-red-50/50'}>
      <CardContent>
        <Flex align="start" gap={3}>
          {result.success ? (
            <CheckCircle className="text-emerald-600 flex-shrink-0" size={16} strokeWidth={1.5} />
          ) : (
            <XCircle className="text-red-600 flex-shrink-0" size={16} strokeWidth={1.5} />
          )}
          <Stack gap={2} className="flex-1">
            <Strong className={result.success ? 'text-emerald-900' : 'text-red-900'}>
              {result.message}
            </Strong>

            {result.imported > 0 && (
              <Inline gap={2}>
                <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                <Text variant="body">{result.imported} enregistrement(s) importe(s) avec succes</Text>
              </Inline>
            )}

            {result.skipped && result.skipped.length > 0 && (
              <Stack gap={2} className="mt-2">
                <Inline gap={2}>
                  <Info size={14} strokeWidth={1.5} />
                  <Text variant="value" className="text-amber-900">
                    {result.skipped.length} doublon(s) ignore(s)
                  </Text>
                </Inline>
                <Card className="max-h-40 overflow-y-auto">
                  <CardContent>
                    <Stack gap={1}>
                      {result.skipped.map((skip, i) => (
                        <Text key={i} variant="body" className="text-amber-800">
                          - Ligne {skip.line}: {skip.student} — {skip.reason}
                        </Text>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            )}

            {result.rejected && result.rejected.length > 0 && (
              <Stack gap={2} className="mt-2">
                <Inline gap={2}>
                  <XCircle size={14} strokeWidth={1.5} />
                  <Text variant="value" className="text-red-900">
                    {result.rejected.length} ligne(s) rejetee(s)
                  </Text>
                </Inline>
                <div className="max-h-80 overflow-y-auto">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Ligne</TableHeader>
                        <TableHeader>Donnees</TableHeader>
                        <TableHeader>Motif(s) du rejet</TableHeader>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {result.rejected.map((rejected, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium text-red-900 whitespace-nowrap">
                            {rejected.line}
                          </TableCell>
                          <TableCell>
                            <Caption className="max-w-md truncate block">
                              {Object.entries(rejected.data)
                                .filter(([, v]) => v)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(' | ')}
                            </Caption>
                          </TableCell>
                          <TableCell className="text-red-700">
                            <Stack gap={1}>
                              {rejected.errors.map((err, j) => (
                                <Text key={j} variant="body">- {err}</Text>
                              ))}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Stack>
            )}
          </Stack>
          {onClose && (
            <IconButton icon={X} variant="ghost" onClick={onClose} />
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}
