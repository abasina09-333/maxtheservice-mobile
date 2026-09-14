import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { dashboardApi } from '../api/dashboard';
import { useAuthStore } from '../store/authStore';
import { useShiftStore } from '../store/shiftStore';
import { DashboardStats, DashboardChartData } from '../types';

export const DashboardScreen = ({ navigation }: any) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chart, setChart] = useState<DashboardChartData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const { user, currentStore } = useAuthStore();
  const { currentShift, checkShift } = useShiftStore();

  const loadData = async () => {
    try {
      const [sData, cData] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getChartData(),
        checkShift(),
      ]);
      setStats(sData);
      setChart(cData);
    } catch (e) {
      console.warn('Dashboard fetch error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
    >
      {/* Top Welcome Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.username || 'Store Manager'}</Text>
          <View style={styles.storeBadge}>
            <MaterialCommunityIcons name="storefront-outline" size={14} color={Colors.primary} />
            <Text style={styles.storeText}>{currentStore?.name || 'Default Store / Branch'}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.shiftPill} onPress={() => navigation.navigate('Shift')}>
          <View style={[styles.statusDot, currentShift ? styles.dotGreen : styles.dotAmber]} />
          <Text style={styles.shiftText}>{currentShift ? 'Shift Open' : 'Shift Closed'}</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Action POS Banner */}
      <TouchableOpacity style={styles.posBanner} onPress={() => navigation.navigate('POS')}>
        <View style={styles.posBannerIcon}>
          <MaterialCommunityIcons name="barcode-scan" size={26} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.posBannerTitle}>Open Mobile POS Checkout</Text>
          <Text style={styles.posBannerSubtitle}>Scan barcodes, take orders & bill customers</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* KPI Metrics Grid */}
          <Text style={styles.sectionTitle}>Business Highlights</Text>
          <View style={styles.kpiGrid}>
            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#E0F2FE' }]}>
                <MaterialCommunityIcons name="cash-multiple" size={22} color="#0284C7" />
              </View>
              <Text style={styles.kpiValue}>Rs {stats?.monthlyRevenue || '0'}</Text>
              <Text style={styles.kpiLabel}>Monthly Revenue</Text>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#DCFCE7' }]}>
                <MaterialCommunityIcons name="cart-outline" size={22} color="#16A34A" />
              </View>
              <Text style={styles.kpiValue}>{stats?.monthlySales ?? 0}</Text>
              <Text style={styles.kpiLabel}>Sales Count</Text>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#FEF3C7' }]}>
                <MaterialCommunityIcons name="cube-outline" size={22} color="#D97706" />
              </View>
              <Text style={styles.kpiValue}>{stats?.items ?? 0}</Text>
              <Text style={styles.kpiLabel}>Catalog Products</Text>
            </View>

            <View style={styles.kpiCard}>
              <View style={[styles.kpiIconBox, { backgroundColor: '#F3E8FF' }]}>
                <MaterialCommunityIcons name="account-group-outline" size={22} color="#7C3AED" />
              </View>
              <Text style={styles.kpiValue}>{stats?.customers ?? 0}</Text>
              <Text style={styles.kpiLabel}>Customers</Text>
            </View>
          </View>

          {/* Revenue Breakdown */}
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <MaterialCommunityIcons name="chart-bell-curve-cumulative" size={20} color={Colors.primary} />
              <Text style={styles.chartTitle}>Recent Sales Performance</Text>
            </View>

            {chart && chart.monthLabels && chart.monthLabels.length > 0 ? (
              <View style={styles.barList}>
                {chart.monthLabels.map((lbl, idx) => {
                  const rev = chart.monthRevenue[idx] || 0;
                  const sales = chart.monthSalesCount[idx] || 0;
                  return (
                    <View key={lbl} style={styles.barRow}>
                      <Text style={styles.barLabel}>{lbl}</Text>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${Math.min(100, Math.max(8, sales * 15))}%` }]} />
                      </View>
                      <Text style={styles.barValue}>{sales} sales</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.emptyText}>No recent sales history recorded.</Text>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  storeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  storeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  shiftPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 100,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotGreen: {
    backgroundColor: Colors.success,
  },
  dotAmber: {
    backgroundColor: Colors.warning,
  },
  shiftText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  posBanner: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  posBannerIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posBannerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  posBannerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 12,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  kpiIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  kpiLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 30,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  barList: {
    gap: 10,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barLabel: {
    width: 55,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  barTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 6,
  },
  barValue: {
    width: 60,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'right',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 13,
    paddingVertical: 12,
  },
});
