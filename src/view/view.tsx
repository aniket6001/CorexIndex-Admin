import { useLocation, useNavigate } from "react-router-dom";

const UserDetails: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const user = state?.user;

  if (!user) {
    return (
      <div className="p-6 text-center text-red-400">
        User data not found
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-6 text-sky-400">
          User Full Information
        </h2>

        <div className="space-y-4 text-sm">
          <Info label="User ID" value={user.userId} />
          <Info label="Username" value={user.username} />
          <Info label="First Name" value={user.FName} />
          <Info label="Last Name" value={user.LName} />
          <Info label="Email" value={user.email} />
          <Info label="Phone" value={user.phone} />
          <Info label="Role" value={user.role} />
          <Info label="Status" value={user.status} />
          <Info label="Created At" value={user.createdAt} />
        </div>

        <button
          onClick={() => navigate(-1)}
          className="mt-6 w-full py-2 rounded-lg border border-gray-400 text-gray-300 hover:bg-white/10 transition"
        >
          Back
        </button>
      </div>
    </div>
  );
};

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between border-b border-white/10 pb-2">
    <span className="text-gray-400">{label}</span>
    <span>{value || "-"}</span>
  </div>
);

export default UserDetails;
