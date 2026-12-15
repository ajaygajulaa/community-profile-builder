
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Shield, Upload, Coins, Heart, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getUsers, deleteUser, uploadMediaFile, getContributions, addContribution, type User, type FundType, type ContributionSummary } from "@/services/database";
import { GANESH_FUND, MARRIAGE_FUND } from "@/lib/fundAmounts";

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

const AdminDashboard = ({ currentUser, onLogout }: AdminDashboardProps) => {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadDescription, setUploadDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState<ContributionSummary | null>(null);
  const [contribUser, setContribUser] = useState("");
  const [contribFund, setContribFund] = useState<FundType>("ganesh_chanda");
  const [contribAmount, setContribAmount] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const usersData = await getUsers();
      setUsers(usersData);
      setSummary(await getContributions());
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      toast({
        title: "User removed",
        description: "User has been removed from the community",
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: "Failed to remove user",
        variant: "destructive",
      });
    }
  };

  const handleAddContribution = async () => {
    const amount = Number(contribAmount);
    if (!contribUser || !(amount > 0)) {
      toast({
        title: "Invalid contribution",
        description: "Choose a member and enter an amount above zero",
        variant: "destructive",
      });
      return;
    }
    try {
      await addContribution(contribUser, contribFund, amount);
      setSummary(await getContributions());
      setContribAmount("");
      toast({ title: "Contribution recorded", description: `₹${amount.toLocaleString()} added` });
    } catch (error) {
      console.error('Error adding contribution:', error);
      toast({
        title: "Error",
        description: "Failed to record contribution",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await uploadMediaFile(selectedFile, uploadDescription);
      toast({
        title: "File uploaded successfully",
        description: `${selectedFile.name} has been uploaded to the gallery`,
      });
      setSelectedFile(null);
      setUploadDescription("");
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload file",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold">Admin Dashboard</h1>
            </div>
            <Button onClick={onLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Welcome, {currentUser.name}</span>
              </CardTitle>
              <CardDescription>
                Manage your village youth community
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Financial Management (static for now) */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Coins className="w-5 h-5 text-orange-600" />
                  <span>Ganesh Chanda Management</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Current Amount (₹)</p>
                <p className="text-2xl font-bold text-orange-600">₹{GANESH_FUND.currentAmount.toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-pink-600" />
                  <span>Marriage Gold Fund</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Total Fund (₹)</p>
                <p className="text-2xl font-bold text-pink-600">₹{MARRIAGE_FUND.totalFund.toLocaleString()}</p>
              </CardContent>
            </Card>
          </div>

          {/* Contributions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Coins className="w-5 h-5" />
                <span>Contributions</span>
              </CardTitle>
              <CardDescription>
                Record what each person gave; totals are the sum of all contributions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-4 gap-3">
                <select
                  aria-label="Member"
                  className="border rounded-md h-10 px-3 text-sm"
                  value={contribUser}
                  onChange={(e) => setContribUser(e.target.value)}
                >
                  <option value="">Select member</option>
                  {users.filter(u => u.role === 'member').map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <select
                  aria-label="Fund"
                  className="border rounded-md h-10 px-3 text-sm"
                  value={contribFund}
                  onChange={(e) => setContribFund(e.target.value as FundType)}
                >
                  <option value="ganesh_chanda">Ganesh Chanda</option>
                  <option value="marriage_gold">Marriage Gold</option>
                </select>
                <Input
                  aria-label="Amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="Amount (₹)"
                  value={contribAmount}
                  onChange={(e) => setContribAmount(e.target.value)}
                />
                <Button onClick={handleAddContribution}>Add Contribution</Button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <p className="text-sm">Total Ganesh Chanda: <span data-testid="total-ganesh_chanda" className="font-bold">₹{(summary?.totals.ganesh_chanda ?? 0).toLocaleString()}</span></p>
                <p className="text-sm">Total Marriage Gold: <span data-testid="total-marriage_gold" className="font-bold">₹{(summary?.totals.marriage_gold ?? 0).toLocaleString()}</span></p>
              </div>
              <ul className="space-y-2" aria-label="Contributions by person">
                {(summary?.perPerson ?? []).map(p => (
                  <li key={`${p.user_id}-${p.fund_type}`} className="flex justify-between border rounded-lg p-3 text-sm">
                    <span>{p.user_name} • {p.fund_type === 'ganesh_chanda' ? 'Ganesh Chanda' : 'Marriage Gold'}</span>
                    <span className="font-semibold">₹{p.amount.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="w-5 h-5" />
                <span>Upload Files & Videos</span>
              </CardTitle>
              <CardDescription>
                Upload photos and videos to the community gallery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="file-upload">Select File</Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Add a description for this file..."
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                />
              </div>
              <Button 
                onClick={handleFileUpload} 
                className="w-full" 
                disabled={!selectedFile || isLoading}
              >
                {isLoading ? "Uploading..." : "Upload File"}
              </Button>
              {selectedFile && (
                <p className="text-sm text-gray-600">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </CardContent>
          </Card>

          {/* Community Members */}
          <Card>
            <CardHeader>
              <CardTitle>Community Members</CardTitle>
              <CardDescription>
                Total members: {users.filter(u => u.role === 'member').length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.filter(u => u.role === 'member').map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-lg font-semibold text-green-600">
                          {user.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{user.name}</h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-sm text-gray-500">{user.occupation} • Age {user.age}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        Joined {user.join_date}
                      </Badge>
                      <Button
                        onClick={() => handleDeleteUser(user.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Statistics */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Total Members</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">
                  {users.filter(u => u.role === 'member').length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Coins className="w-5 h-5" />
                  <span>Ganesh Fund</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-orange-600">
                  ₹{GANESH_FUND.currentAmount.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Heart className="w-5 h-5" />
                  <span>Marriage Fund</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-pink-600">
                  ₹{MARRIAGE_FUND.totalFund.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
