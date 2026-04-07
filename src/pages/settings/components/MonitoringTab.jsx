import React, { useState, useEffect, useCallback } from 'react';
import {
  Stack,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Grid,
  Badge,
  Button,
  Flex,
  Muted,
  Small,
} from '../../../components/ui';
import {
  Activity,
  RefreshCw,
  ExternalLink,
  Database,
  HardDrive,
  Shield,
  Zap,
  Server,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import apiService from '../../../services/apiService';

const ICON_MAP = {
  Database,
  HardDrive,
  Shield,
  Zap,
  Server,
};

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}j ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function ServiceCard({ service }) {
  const isHealthy = service.status === 'healthy';
  const Icon = ICON_MAP[service.icon] || Server;

  return (
    <Card>
      <CardContent>
        <Flex justify="between" align="start">
          <Flex align="center" gap={3}>
            <div className={`p-2 rounded-lg ${isHealthy ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
              <Icon size={20} />
            </div>
            <Stack gap={0}>
              <span className="font-medium text-sm">{service.name}</span>
              {service.responseTime !== undefined && (
                <Muted><Small>{service.responseTime}ms</Small></Muted>
              )}
            </Stack>
          </Flex>
          <Badge variant={isHealthy ? 'success' : 'danger'}>
            {isHealthy ? 'OK' : 'Down'}
          </Badge>
        </Flex>

        {service.details && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            {Object.entries(service.details).map(([key, value]) => (
              <Flex key={key} justify="between" className="text-xs text-gray-500 py-0.5">
                <span>{key}</span>
                <span className="font-mono text-gray-700">
                  {key === 'uptime' ? formatUptime(value) :
                   key === 'memoryMB' ? `${value} MB` : String(value)}
                </span>
              </Flex>
            ))}
          </div>
        )}

        {service.error && (
          <div className="mt-3 pt-3 border-t border-red-100">
            <Flex align="center" gap={1} className="text-xs text-red-600">
              <AlertTriangle size={16} />
              <span>{service.error}</span>
            </Flex>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function MonitoringTab() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastCheck, setLastCheck] = useState(null);
  const [overallStatus, setOverallStatus] = useState(null);

  const fetchHealth = useCallback(async () => {
    try {
      const data = await apiService.get('/monitoring/services');
      setServices(data.services || []);
      setOverallStatus(data.overallStatus);
      setLastCheck(new Date());
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, [fetchHealth]);

  const healthyCount = services.filter(s => s.status === 'healthy').length;

  return (
    <Stack gap={6}>
      {/* Header with status summary */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <Flex align="center" gap={3}>
              <Activity size={20} className="text-primary-600" />
              <CardTitle>Etat des services</CardTitle>
              {overallStatus && (
                <Badge variant={overallStatus === 'healthy' ? 'success' : 'warning'}>
                  {overallStatus === 'healthy' ? 'Tous operationnels' : 'Degradation detectee'}
                </Badge>
              )}
            </Flex>
            <Flex align="center" gap={3}>
              {lastCheck && (
                <Muted>
                  <Flex align="center" gap={1}>
                    <Clock size={16} />
                    <Small>
                      {lastCheck.toLocaleTimeString('fr-FR')}
                    </Small>
                  </Flex>
                </Muted>
              )}
              <Button
                variant="ghost"
                size="sm"
                icon={RefreshCw}
                onClick={() => { setLoading(true); fetchHealth(); }}
                disabled={loading}
              >
                Rafraichir
              </Button>
            </Flex>
          </Flex>
        </CardHeader>
        <CardContent>
          {loading && services.length === 0 ? (
            <div className="text-center py-8">
              <RefreshCw size={24} className="animate-spin text-gray-400 mx-auto mb-2" />
              <Muted>Verification des services...</Muted>
            </div>
          ) : (
            <Stack gap={4}>
              {/* Summary bar */}
              <Flex align="center" gap={2} className="text-sm">
                <CheckCircle size={16} className="text-emerald-500" />
                <span>{healthyCount}/{services.length} services operationnels</span>
                {healthyCount < services.length && (
                  <>
                    <span className="text-gray-300">|</span>
                    <XCircle size={16} className="text-red-500" />
                    <span className="text-red-600">{services.length - healthyCount} en erreur</span>
                  </>
                )}
              </Flex>

              {/* Service cards grid */}
              <Grid columns={3} gap={4}>
                {services.map((service, idx) => (
                  <ServiceCard key={service.name || idx} service={service} />
                ))}
              </Grid>
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Container Logs section */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <Flex align="center" gap={3}>
              <Server size={20} className="text-primary-600" />
              <CardTitle>Logs des containers</CardTitle>
            </Flex>
            <Button
              variant="primary"
              size="sm"
              icon={ExternalLink}
              iconPosition="right"
              onClick={() => window.open('/services/dozzle', '_blank')}
            >
              Ouvrir Dozzle
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <Stack gap={2}>
              <p>
                <strong>Dozzle</strong> est un visualiseur de logs Docker leger.
                Il permet de consulter les logs de tous les containers en temps reel.
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-500">
                <li>Logs en temps reel avec streaming</li>
                <li>Recherche et filtrage par container</li>
                <li>Support des couleurs ANSI</li>
                <li>Acces protege (administrateurs uniquement)</li>
              </ul>
            </Stack>
          </div>
        </CardContent>
      </Card>
      {/* Job Queues section */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <Flex align="center" gap={3}>
              <Server size={20} className="text-amber-600" />
              <CardTitle>Files d'attente (Queues)</CardTitle>
            </Flex>
            <Button
              variant="primary"
              size="sm"
              icon={ExternalLink}
              iconPosition="right"
              onClick={() => window.open('/services/queues', '_blank')}
            >
              Ouvrir Bull Board
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <Stack gap={2}>
              <p>
                <strong>Bull Board</strong> est un tableau de bord pour les files d'attente BullMQ.
                Il permet de surveiller les jobs d'automatisation en temps reel.
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-500">
                <li>Visualisation des jobs en attente, actifs, termines et echoues</li>
                <li>Retry manuel des jobs echoues</li>
                <li>Suivi des delais et des executions programmees</li>
                <li>Acces protege (administrateurs uniquement)</li>
              </ul>
            </Stack>
          </div>
        </CardContent>
      </Card>
    </Stack>
  );
}
