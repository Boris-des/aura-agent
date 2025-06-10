'use client';

import { useState, useEffect } from 'react';

interface UserDashboardProps {
  user: any;
}

export function UserDashboard({ user }: UserDashboardProps) {
  const [activeSection, setActiveSection] = useState<'overview' | 'subscription' | 'teams' | 'schedules'>('overview');
  const [usageStats, setUsageStats] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const token = localStorage.getItem('aura_token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [usageRes, subRes, teamsRes, schedulesRes, plansRes] = await Promise.all([
        fetch('/api/payments?action=getUsageStats', { headers }),
        fetch('/api/payments?action=getCurrentSubscription', { headers }),
        fetch('/api/teams?action=getUserTeams', { headers }),
        fetch('/api/schedules?action=getUserSchedules', { headers }),
        fetch('/api/payments?action=getPlans', { headers }),
      ]);

      const [usageData, subData, teamsData, schedulesData, plansData] = await Promise.all([
        usageRes.json(),
        subRes.json(),
        teamsRes.json(),
        schedulesRes.json(),
        plansRes.json(),
      ]);

      if (usageData.success) setUsageStats(usageData.stats);
      if (subData.success) setSubscription(subData.subscription);
      if (teamsData.success) setTeams(teamsData.teams);
      if (schedulesData.success) setSchedules(schedulesData.schedules);
      if (plansData.success) setPlans(plansData.plans);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async (planId: string) => {
    try {
      const token = localStorage.getItem('aura_token');
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'subscribe',
          planId,
          paymentMethod: 'mock',
        }),
      });

      const data = await response.json();
      if (data.success) {
        alert('Subscription updated successfully!');
        loadDashboardData();
      } else {
        alert('Subscription failed: ' + data.error);
      }
    } catch (error) {
      alert('Subscription failed. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Navigation */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex space-x-6 border-b">
          {[
            { key: 'overview', label: '📊 Overview', icon: '📊' },
            { key: 'subscription', label: '💳 Subscription', icon: '💳' },
            { key: 'teams', label: '👥 Teams', icon: '👥' },
            { key: 'schedules', label: '⏰ Schedules', icon: '⏰' },
          ].map((section) => (
            <button
              key={section.key}
              onClick={() => setActiveSection(section.key as any)}
              className={`pb-4 px-1 border-b-2 font-medium text-sm ${
                activeSection === section.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Section */}
      {activeSection === 'overview' && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Usage Stats */}
          {usageStats && (
            <>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">📋 Tasks Usage</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Used</span>
                    <span className="font-medium">{usageStats.tasks.current}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Limit</span>
                    <span className="font-medium">
                      {usageStats.tasks.limit === -1 ? 'Unlimited' : usageStats.tasks.limit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: usageStats.tasks.limit === -1 
                          ? '20%' 
                          : `${Math.min((usageStats.tasks.current / usageStats.tasks.limit) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">👥 Teams Usage</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Used</span>
                    <span className="font-medium">{usageStats.teams.current}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Limit</span>
                    <span className="font-medium">
                      {usageStats.teams.limit === -1 ? 'Unlimited' : usageStats.teams.limit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{
                        width: usageStats.teams.limit === -1 
                          ? '20%' 
                          : `${Math.min((usageStats.teams.current / usageStats.teams.limit) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">⏰ Schedules Usage</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Used</span>
                    <span className="font-medium">{usageStats.schedules.current}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Limit</span>
                    <span className="font-medium">
                      {usageStats.schedules.limit === -1 ? 'Unlimited' : usageStats.schedules.limit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{
                        width: usageStats.schedules.limit === -1 
                          ? '20%' 
                          : `${Math.min((usageStats.schedules.current / usageStats.schedules.limit) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Subscription Section */}
      {activeSection === 'subscription' && (
        <div className="space-y-6">
          {/* Current Plan */}
          {subscription && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Current Plan</h3>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{subscription.plan.name}</h4>
                  <p className="text-gray-600">
                    ${subscription.plan.price}/{subscription.plan.interval}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Status: <span className="capitalize">{subscription.status}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Next billing</p>
                  <p className="font-medium">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Available Plans */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Available Plans</h3>
            <div className="grid gap-6 md:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`border rounded-lg p-6 ${
                    subscription?.plan.id === plan.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <h4 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                  <p className="text-3xl font-bold text-gray-900 mb-4">
                    ${plan.price}
                    <span className="text-sm font-normal text-gray-500">/{plan.interval}</span>
                  </p>
                  
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-center text-sm">
                      <span className="text-green-500 mr-2">✓</span>
                      {plan.features.maxTasks === -1 ? 'Unlimited' : plan.features.maxTasks} tasks
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="text-green-500 mr-2">✓</span>
                      {plan.features.maxTeams === -1 ? 'Unlimited' : plan.features.maxTeams} teams
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="text-green-500 mr-2">✓</span>
                      {plan.features.maxSchedules === -1 ? 'Unlimited' : plan.features.maxSchedules} schedules
                    </li>
                    <li className="flex items-center text-sm">
                      <span className={`mr-2 ${plan.features.premiumModels ? 'text-green-500' : 'text-gray-400'}`}>
                        {plan.features.premiumModels ? '✓' : '✗'}
                      </span>
                      Premium AI models
                    </li>
                    <li className="flex items-center text-sm">
                      <span className="text-green-500 mr-2">✓</span>
                      Export: {plan.features.exportFormats.join(', ')}
                    </li>
                  </ul>

                  {subscription?.plan.id === plan.id ? (
                    <button
                      disabled
                      className="w-full bg-gray-100 text-gray-500 py-2 px-4 rounded-md cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(plan.id)}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                    >
                      {plan.price === 0 ? 'Downgrade' : 'Upgrade'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Teams Section */}
      {activeSection === 'teams' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Your Teams</h3>
          {teams.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">👥</div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No teams yet</h4>
              <p className="text-gray-600">Create or join a team to collaborate on AI automation tasks!</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {teams.map((team) => (
                <div key={team.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">{team.name}</h4>
                  <p className="text-sm text-gray-600 mb-3">{team.description}</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">{team.memberCount} members</span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                      {team.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Schedules Section */}
      {activeSection === 'schedules' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Scheduled Tasks</h3>
          {schedules.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">⏰</div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No scheduled tasks</h4>
              <p className="text-gray-600">Schedule tasks to run automatically at specific times!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">Task Schedule</h4>
                      <p className="text-sm text-gray-600 mt-1">Pattern: {schedule.cronPattern}</p>
                      <p className="text-sm text-gray-500">
                        Next run: {schedule.nextRun ? new Date(schedule.nextRun).toLocaleString() : 'Not scheduled'}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      schedule.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {schedule.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

