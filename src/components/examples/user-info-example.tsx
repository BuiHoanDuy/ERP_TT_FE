import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

export const UserInfoExample = () => {
  // Access user data directly from Redux store
  const { user, isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  );

  if (isLoading) {
    return <div>Loading user data...</div>;
  }

  if (!isAuthenticated) {
    return <div>Not authenticated</div>;
  }

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-2">User Info from Redux Store</h3>
      <div className="space-y-2">
        <p>
          <strong>Name:</strong> {user?.displayName}
        </p>
        <p>
          <strong>Username:</strong> {user?.userName}
        </p>
        <p>
          <strong>Email:</strong> {user?.email}
        </p>
        <p>
          <strong>Role:</strong> {user?.role}
        </p>
        <p>
          <strong>Status:</strong> {user?.status}
        </p>
      </div>
    </div>
  );
};
