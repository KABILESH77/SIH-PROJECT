import React, { useState, useEffect } from 'react';
import { Button } from './button';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './dialog';
import { Input } from './input';
import { Badge } from './badge';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from "sonner@2.0.3";
import apiService, { LeaderboardUser } from '../../services/api';
import { supabase, supabaseAuth, supabaseCourses, supabaseFriends, type FriendProfile, type FriendRequestWithUser, type SentFriendRequestWithUser, type SearchUserResult } from '../../services/supabase';
import KolamLoader from './kolam-loader';
import {
  Users,
  Trophy,
  Crown,
  Medal,
  Search,
  UserPlus,
  Check,
  X,
  Star,
  TrendingUp,
  Activity,
  Clock,
  Filter,
  Settings,
  Shield,
  Globe,
  Lock,
  Eye,
  MoreHorizontal,
  Sparkles,
  Target,
  Calendar,
  Award,
  Heart,
  UserCheck,
  UserX,
  MessageCircle,
  Gift
} from 'lucide-react';

interface LeaderboardUserDisplay {
  _id: string;
  name: string;
  username: string;
  avatar?: string | null;
  totalPoints: number;
  level: number;
  rank: number;
  totalCompletedSteps?: number;
  totalCompletedCourses?: number;
}

interface FriendsLeaderboardProps {
  className?: string;
  currentUser?: string;
  currentUserId?: string;
}

const FriendsLeaderboard: React.FC<FriendsLeaderboardProps> = ({
  className = "",
  currentUser = "You",
  currentUserId = "user-1"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState('all');
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: 'friends',
    allowFriendRequests: true,
    showOnlineStatus: true
  });

  // Leaderboard data from backend
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUserDisplay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Search for new friends
  const [searchResults, setSearchResults] = useState<SearchUserResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Friend requests
  const [pendingRequests, setPendingRequests] = useState<FriendRequestWithUser[]>([]);
  const [sentRequests, setSentRequests] = useState<SentFriendRequestWithUser[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  // Fetch leaderboard data (friends only)
  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch friends from Supabase
      const friends = await supabaseFriends.getUserFriends();
      
      if (friends && friends.length > 0) {
        // Sort friends by points (highest first) and assign ranks
        const sortedFriends = [...friends].sort((a, b) => b.points - a.points);
        
        // Map friends to leaderboard display format
        const friendsData: LeaderboardUserDisplay[] = sortedFriends.map((friend, index) => ({
          _id: friend.id,
          name: friend.username || 'Unknown',
          username: friend.username || 'unknown',
          avatar: null,
          totalPoints: friend.points,
          level: friend.level,
          rank: index + 1,
          totalCompletedSteps: 0,
          totalCompletedCourses: 0
        }));

        setLeaderboardData(friendsData);
      } else {
        setLeaderboardData([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch friends leaderboard:', err);
      setError(err.message || 'Failed to fetch friends leaderboard');
      setLeaderboardData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    
    fetchLeaderboard();

    // Listen for refetch events
    const handleRefetch = () => {
      fetchLeaderboard();
    };

    window.addEventListener('refetch-leaderboard', handleRefetch);
    window.addEventListener('lessonCompleted', handleRefetch);
    return () => {
      window.removeEventListener('refetch-leaderboard', handleRefetch);
      window.removeEventListener('lessonCompleted', handleRefetch);
    };
  }, [isOpen]);

  // Filter leaderboard data (no sorting - backend already sorted)
  const filteredLeaderboard = leaderboardData.filter((entry) => {
    if (filterBy === 'top') return entry.rank <= 5;
    return true;
  });

  // Search for new friends using Supabase
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    try {
      console.log('Searching for users with query:', query);
      const results = await supabaseFriends.searchUsers(query, 20);
      console.log('Search results:', results);
      setSearchResults(results);
      
      if (results.length === 0) {
        console.warn('No users found. Check: 1) SQL schema deployed, 2) user_profiles table has data, 3) not searching for yourself or existing friends');
      }
    } catch (err: any) {
      console.error('Search failed:', err);
      console.error('Error details:', err.message, err.code, err.details);
      toast.error('Search failed', {
        description: err.message || 'Unable to search for users. Please check console for details.'
      });
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle friend request
  const sendFriendRequest = async (user: SearchUserResult) => {
    try {
      await supabaseFriends.sendFriendRequest(user.id);
      toast.success(`Friend request sent to ${user.username}!`, {
        description: "They'll be notified of your request."
      });
      
      // Remove from search results
      setSearchResults(prev => prev.filter(u => u.id !== user.id));
      
      // Refresh sent requests
      fetchFriendRequests();
    } catch (err: any) {
      console.error('Failed to send friend request:', err);
      toast.error('Failed to send friend request', {
        description: err.message || 'Please try again later'
      });
    }
  };

  // Fetch friend requests
  const fetchFriendRequests = async () => {
    setLoadingRequests(true);
    try {
      const [pending, sent] = await Promise.all([
        supabaseFriends.getPendingFriendRequests(),
        supabaseFriends.getSentFriendRequests()
      ]);
      setPendingRequests(pending);
      setSentRequests(sent);
    } catch (err: any) {
      console.error('Failed to fetch friend requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  // Accept friend request
  const handleAcceptRequest = async (requestId: string) => {
    try {
      // Find the request to get sender info
      const request = pendingRequests.find(r => r.id === requestId);
      
      await supabaseFriends.acceptFriendRequest(requestId);
      
      toast.success('Friend Request Accepted! 🎉', {
        description: request 
          ? `You and ${request.sender_username} are now friends!`
          : 'You are now friends',
        duration: 5000
      });
      
      // Refresh friend requests
      await fetchFriendRequests();
      
      // Refresh leaderboard immediately to show new friend
      setTimeout(() => {
        fetchLeaderboard();
      }, 500);
      
      // Also trigger event for other components
      const event = new Event('refetch-leaderboard');
      window.dispatchEvent(event);
    } catch (err: any) {
      console.error('Failed to accept friend request:', err);
      toast.error('Failed to accept request', {
        description: err.message || 'Please try again later'
      });
    }
  };

  // Reject friend request
  const handleRejectRequest = async (requestId: string) => {
    try {
      const request = pendingRequests.find(r => r.id === requestId);
      
      await supabaseFriends.rejectFriendRequest(requestId);
      
      toast.info('Friend Request Declined', {
        description: request 
          ? `Declined friend request from ${request.sender_username}`
          : 'Friend request declined',
        duration: 3000
      });
      
      fetchFriendRequests();
    } catch (err: any) {
      console.error('Failed to reject friend request:', err);
      toast.error('Failed to reject request', {
        description: err.message || 'Please try again later'
      });
    }
  };

  // Cancel sent friend request
  const handleCancelRequest = async (requestId: string) => {
    try {
      await supabaseFriends.cancelFriendRequest(requestId);
      toast.success('Friend request cancelled');
      fetchFriendRequests();
    } catch (err: any) {
      console.error('Failed to cancel friend request:', err);
      toast.error('Failed to cancel request', {
        description: err.message || 'Please try again later'
      });
    }
  };

  // Privacy settings dialog
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);

  // Fetch friend requests when dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchFriendRequests();
    }
  }, [isOpen]);

  // Real-time subscription for friend request status changes
  useEffect(() => {
    let subscription: any;

    const setupRealtimeSubscription = async () => {
      try {
        const user = await supabaseAuth.getUser();
        if (!user) return;

        // Subscribe to friend_requests table for changes
        subscription = supabase
          .channel('friend_requests_changes')
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'friend_requests',
              filter: `sender_id=eq.${user.id}`
            },
            (payload: any) => {
              // Notification when someone accepts/rejects your friend request
              const { new: newRecord, old: oldRecord } = payload;
              
              if (oldRecord.status === 'pending' && newRecord.status === 'accepted') {
                // Your friend request was accepted!
                supabaseFriends.getUserFriends().then(friends => {
                  const acceptedFriend = friends.find(f => f.id === newRecord.receiver_id);
                  if (acceptedFriend) {
                    toast.success('Friend Request Accepted! 🎉', {
                      description: `${acceptedFriend.username} accepted your friend request. You are now friends!`,
                      duration: 5000
                    });
                  }
                });
                
                // Refresh data
                fetchFriendRequests();
                
                // Refresh leaderboard to show new friend
                setTimeout(() => {
                  fetchLeaderboard();
                }, 500);
                
                const event = new Event('refetch-leaderboard');
                window.dispatchEvent(event);
              } else if (oldRecord.status === 'pending' && newRecord.status === 'rejected') {
                // Your friend request was rejected
                toast.info('Friend Request Declined', {
                  description: 'Your friend request was not accepted.',
                  duration: 4000
                });
                
                // Refresh sent requests
                fetchFriendRequests();
              }
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'friend_requests',
              filter: `receiver_id=eq.${user.id}`
            },
            (payload: any) => {
              // New friend request received
              const newRequest = payload.new;
              supabaseFriends.getPendingFriendRequests().then(requests => {
                const request = requests.find(r => r.id === newRequest.id);
                if (request) {
                  toast.info('New Friend Request! 👋', {
                    description: `${request.sender_username} sent you a friend request.`,
                    duration: 5000
                  });
                }
              });
              
              // Refresh pending requests
              fetchFriendRequests();
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'friendships'
            },
            () => {
              // New friendship created - refresh leaderboard
              setTimeout(() => {
                fetchLeaderboard();
              }, 500);
            }
          )
          .subscribe();
      } catch (err) {
        console.error('Failed to setup realtime subscription:', err);
      }
    };

    setupRealtimeSubscription();

    // Cleanup subscription on unmount
    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    
    const delayedSearch = setTimeout(() => {
      if (!isCancelled) {
        searchUsers(searchQuery);
      }
    }, 300);

    return () => {
      isCancelled = true;
      clearTimeout(delayedSearch);
    };
  }, [searchQuery]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={`rounded-xl ${className}`}>
          <Trophy className="w-4 h-4 mr-2" />
          View Leaderboard
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-primary" />
              <span>Friends Leaderboard</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPrivacySettings(true)}
            >
              <Settings className="w-4 h-4" />
            </Button>
          </DialogTitle>
          <DialogDescription>
            Connect with other Kolam artists, compare your progress, and celebrate achievements together.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="leaderboard" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="find-friends">Find Friends</TabsTrigger>
            <TabsTrigger value="requests">
              Friend Requests
            </TabsTrigger>
          </TabsList>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-4">
            {/* Filters */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger className="w-[120px] rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="top">Top 5</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Badge variant="outline" className="text-xs">
                {filteredLeaderboard.length} {filteredLeaderboard.length === 1 ? 'friend' : 'friends'}
              </Badge>
            </div>

            {/* Leaderboard List */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {loading ? (
                <KolamLoader message="Gathering leaderboard wisdom..." />
              ) : error ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">{error}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 rounded-xl"
                    onClick={() => {
                      setError(null);
                      if (isOpen) {
                        // Trigger refetch
                        const event = new Event('refetch-leaderboard');
                        window.dispatchEvent(event);
                      }
                    }}
                  >
                    Try Again
                  </Button>
                </div>
              ) : filteredLeaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">No friends yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Add friends to see their progress on the leaderboard
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 rounded-xl"
                    onClick={() => {
                      // Switch to Find Friends tab
                      const findFriendsTab = document.querySelector('[value="find-friends"]') as HTMLElement;
                      if (findFriendsTab) findFriendsTab.click();
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Find Friends
                  </Button>
                </div>
              ) : (
                filteredLeaderboard.map((entry) => {
                  // Check if this is the current user (by ID or username match)
                  const token = apiService.getToken();
                  let isCurrentUser = false;
                  if (token && entry._id) {
                    try {
                      // Decode JWT to get user ID (simple check)
                      const payload = JSON.parse(atob(token.split('.')[1]));
                      isCurrentUser = entry._id === payload.id || entry._id === currentUserId;
                    } catch {
                      // Fallback to username match
                      isCurrentUser = entry.username === currentUser.toLowerCase().replace(/\s+/g, '_');
                    }
                  }

                  return (
                    <motion.div
                      key={entry._id || entry.username}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className={`flex items-center space-x-4 p-4 rounded-xl border transition-colors ${
                        isCurrentUser
                          ? 'bg-white border-primary' 
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {/* Rank */}
                      <div className="flex-shrink-0 w-12 text-center">
                        {entry.rank === 1 ? (
                          <Crown className="w-6 h-6 text-yellow-500 mx-auto" />
                        ) : entry.rank === 2 ? (
                          <Medal className="w-6 h-6 text-gray-400 mx-auto" />
                        ) : entry.rank === 3 ? (
                          <Medal className="w-6 h-6 text-amber-600 mx-auto" />
                        ) : (
                          <span className="text-lg font-bold text-muted-foreground">
                            #{entry.rank}
                          </span>
                        )}
                      </div>

                      {/* Avatar */}
                      <div className="relative">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={entry.avatar || undefined} alt={entry.name} />
                          <AvatarFallback>{entry.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-foreground truncate">
                            {isCurrentUser ? currentUser : entry.name}
                          </h4>
                        </div>
                        <p className="text-sm text-muted-foreground">@{entry.username}</p>
                        <div className="flex items-center space-x-3 mt-1 text-xs text-muted-foreground">
                          <span>Level {entry.level}</span>
                          {entry.totalCompletedSteps !== undefined && entry.totalCompletedSteps > 0 && (
                            <>
                              <span>•</span>
                              <span>{entry.totalCompletedSteps} steps</span>
                            </>
                          )}
                          {entry.totalCompletedCourses !== undefined && entry.totalCompletedCourses > 0 && (
                            <>
                              <span>•</span>
                              <span>{entry.totalCompletedCourses} courses</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="text-right">
                        <div className="text-lg font-bold text-foreground">
                          {entry.totalPoints.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">points</div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </TabsContent>

          {/* Find Friends Tab */}
          <TabsContent value="find-friends" className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by username or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl"
              />
            </div>

            {/* Search Results */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {isSearching ? (
                <div className="text-center py-8">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Searching...</p>
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((user: SearchUserResult) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center space-x-4 p-4 bg-white rounded-xl border border-gray-200"
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={undefined} alt={user.username} />
                      <AvatarFallback>{user.username.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground">{user.username}</h4>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          Level {user.level}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {user.points} points
                        </Badge>
                      </div>
                    </div>

                    <Button
                      onClick={() => sendFriendRequest(user)}
                      size="sm"
                      className="rounded-xl"
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Add Friend
                    </Button>
                  </motion.div>
                ))
              ) : searchQuery ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">No users found</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try searching with a different username or email
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">
                    Search for friends to connect with other Kolam artists
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Friend Requests Tab */}
          <TabsContent value="requests" className="space-y-4">
            {loadingRequests ? (
              <KolamLoader message="Loading friend requests..." />
            ) : (
              <>
                {/* Received Requests */}
                {pendingRequests.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <UserCheck className="w-4 h-4" />
                      Received Requests ({pendingRequests.length})
                    </h3>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {pendingRequests.map((request) => (
                        <motion.div
                          key={request.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center space-x-4 p-4 bg-white rounded-xl border border-gray-200"
                        >
                          <Avatar className="w-10 h-10">
                            <AvatarFallback>{request.sender_username.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>

                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground">{request.sender_username}</h4>
                            <p className="text-sm text-muted-foreground">{request.sender_email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                Level {request.sender_level}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {request.sender_points} points
                              </Badge>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAcceptRequest(request.id)}
                              size="sm"
                              className="rounded-xl bg-green-600 hover:bg-green-700"
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Accept
                            </Button>
                            <Button
                              onClick={() => handleRejectRequest(request.id)}
                              size="sm"
                              variant="outline"
                              className="rounded-xl"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sent Requests */}
                {sentRequests.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Sent Requests ({sentRequests.length})
                    </h3>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {sentRequests.map((request) => (
                        <motion.div
                          key={request.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
                        >
                          <Avatar className="w-10 h-10">
                            <AvatarFallback>{request.receiver_username.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>

                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground">{request.receiver_username}</h4>
                            <p className="text-sm text-muted-foreground">{request.receiver_email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                Level {request.receiver_level}
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-yellow-100">
                                Pending
                              </Badge>
                            </div>
                          </div>

                          <Button
                            onClick={() => handleCancelRequest(request.id)}
                            size="sm"
                            variant="outline"
                            className="rounded-xl"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* No Requests */}
                {pendingRequests.length === 0 && sentRequests.length === 0 && (
                  <div className="text-center py-8">
                    <UserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground">No friend requests</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Use the Find Friends tab to connect with other Kolam artists
                    </p>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>

        {/* Privacy Settings Dialog */}
        <Dialog open={showPrivacySettings} onOpenChange={setShowPrivacySettings}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-primary" />
                <span>Privacy Settings</span>
              </DialogTitle>
              <DialogDescription>
                Control who can see your profile and send you friend requests.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Profile Visibility</label>
                  <Select
                  value={privacySettings.profileVisibility}
                  onValueChange={(value: string) => setPrivacySettings(prev => ({ ...prev, profileVisibility: value }))}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4" />
                        <span>Public</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="friends">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4" />
                        <span>Friends Only</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="private">
                      <div className="flex items-center space-x-2">
                        <Lock className="w-4 h-4" />
                        <span>Private</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Allow Friend Requests</label>
                  <p className="text-xs text-muted-foreground">Let others send you friend requests</p>
                </div>
                <Button
                  variant={privacySettings.allowFriendRequests ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPrivacySettings(prev => ({ ...prev, allowFriendRequests: !prev.allowFriendRequests }))}
                >
                  {privacySettings.allowFriendRequests ? "Enabled" : "Disabled"}
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium">Show Online Status</label>
                  <p className="text-xs text-muted-foreground">Display when you're online</p>
                </div>
                <Button
                  variant={privacySettings.showOnlineStatus ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPrivacySettings(prev => ({ ...prev, showOnlineStatus: !prev.showOnlineStatus }))}
                >
                  {privacySettings.showOnlineStatus ? "Enabled" : "Disabled"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default FriendsLeaderboard;