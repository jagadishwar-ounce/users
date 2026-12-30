import { useEffect, useState } from "react";
import "./root.css";
import { ToastContainer, toast } from "react-toastify";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Button from "@mui/material/Button";
import UserForm from "./UserForm";

const TOAST_CONTAINER_ID = "users-microfrontend-toast";

export default function Root(props) {
  return (
    <BrowserRouter basename="/app1">
      <UsersContent />
    </BrowserRouter>
  );
}

function UsersContent() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [deleteUserId, setDeleteUserId] = useState(null);

  useEffect(() => {
    const fetchUsers = () => {
      fetch("https://fakestoreapi.com/users")
        .then((response) => {
          return response.json();
        })
        .then((result) => {
          setUsers(result);
        })
        .catch((error) => {
          toast.error(error.message, { containerId: TOAST_CONTAINER_ID });
        });
    };

    fetchUsers();
    return () => {
      toast.dismiss({ containerId: TOAST_CONTAINER_ID });
    };
  }, []);

  //!----------------------------------------------------------------------------------------------------

  const handleSave = (formData, editId) => {
    if (editId !== null && editId !== undefined) {
      const updatingUser = users.find((user) => user.id === editId);

      const changedUser =
        updatingUser.name.firstname !== formData.firstname ||
        updatingUser.email !== formData.email ||
        updatingUser.phone !== formData.phone ||
        updatingUser.address.city !== formData.address;

      if (changedUser) {
        setUsers((prev) =>
          prev.map((user) =>
            user.id === editId
              ? {
                  ...user,
                  name: { firstname: formData.firstname },
                  email: formData.email,
                  phone: formData.phone,
                  address: { city: formData.address },
                }
              : user
          )
        );
        toast.success("User Details updated...", {
          containerId: TOAST_CONTAINER_ID,
        });
        return true;
      } else {
        toast.warn("No changes are made...", {
          containerId: TOAST_CONTAINER_ID,
        });
        return;
      }
    } else {
      const newUser = {
        id: users.length + 1,
        name: { firstname: formData.firstname },
        email: formData.email,
        phone: formData.phone,
        address: { city: formData.address },
      };

      setUsers((prev) => [...prev, newUser]);
      toast.success("User Details Saved...", {
        containerId: TOAST_CONTAINER_ID,
      });
      return true;
    }
  };

  //!----------------------------------------------------------------------------------------------------
  const handleOpenDeleteModal = (id) => {
    setDeleteUserId(id);
  };

  const handleCloseDeleteModal = () => {
    setDeleteUserId(null);
  };

  const confirmDeleteUser = () => {
    setUsers((prev) => prev.filter((user) => user.id !== deleteUserId));
    toast.success("User Deleted...", { containerId: TOAST_CONTAINER_ID });
    handleCloseDeleteModal();
    setDeleteUserId(null);
  };

  const deletingUser = users.find((user) => user.id === deleteUserId);

  //!----------------------------------------------------------------------------------------------------

  return (
    <div className="userApp">
      <ToastContainer
        containerId={TOAST_CONTAINER_ID}
        position="top-right"
        autoClose={2000}
        theme="colored"
        newestOnTop
        style={{ zIndex: 99999 }}
      />

      <Routes>
        <Route
          path="/"
          element={
            <>
              <h1>Users Data</h1>
              <div className="userContain">
                <div>
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>NAME</th>
                        <th>EMAIL</th>
                        <th>PHONE</th>
                        <th>ADDRESS</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.id}</td>
                          <td>{user.name.firstname}</td>
                          <td>{user.email}</td>
                          <td>{user.phone}</td>
                          <td>{user.address.city}</td>
                          <td>
                            <button
                              onClick={() => navigate(`/edit/${user.id}`)}
                            >
                              Edit
                            </button>
                            &nbsp;
                            <button
                              onClick={() => handleOpenDeleteModal(user.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button className="addUserBtn" onClick={() => navigate("/add")}>
                  Add User
                </button>
              </div>

              <Modal
                open={deleteUserId !== null}
                onClose={handleCloseDeleteModal}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    backgroundColor: "white",
                    padding: "30px 40px",
                    borderRadius: "5px",
                  }}
                >
                  <h2 style={{ marginBottom: "10px" }}>Confirm Delete...</h2>
                  {deletingUser && (
                    <p style={{ marginBottom: "13px" }}>
                      Are you sure you want to delete Name:
                      <strong>{deletingUser.name.firstname}</strong>&nbsp;
                      Email:<strong>{deletingUser.email}</strong>?
                    </p>
                  )}
                  <div className="DeletePopBtns">
                    <div>
                      <Button
                        style={{
                          border: "1px solid ",
                          backgroundColor: "red",
                          color: "white",
                        }}
                        onClick={confirmDeleteUser}
                      >
                        Yes
                      </Button>{" "}
                      &nbsp;&nbsp;
                      <Button
                        style={{
                          border: "1px solid",
                          backgroundColor: "blue",
                          color: "white",
                        }}
                        onClick={handleCloseDeleteModal}
                      >
                        No
                      </Button>
                    </div>
                  </div>
                </Box>
              </Modal>
            </>
          }
        />

        <Route
          path="/add"
          element={
            <UserForm
              users={users}
              saveUser={handleSave}
              toastId={TOAST_CONTAINER_ID}
            />
          }
        />

        <Route
          path="/edit/:id"
          element={
            <UserForm
              users={users}
              saveUser={handleSave}
              toastId={TOAST_CONTAINER_ID}
            />
          }
        />
      </Routes>
    </div>
  );
}
