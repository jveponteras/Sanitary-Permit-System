import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlineCheck,
} from "react-icons/hi";
import "./Users.css";

const Inspectors = () => {
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInspector, setEditingInspector] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    fetchInspectors();
  }, []);

  const fetchInspectors = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/admin/inspectors", {
        withCredentials: true,
      });

      if (response.data.success) {
        setInspectors(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching inspectors:", error);
      toast.error("Failed to load inspectors");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      if (editingInspector) {
        response = await axios.put(
          `http://localhost:4000/api/v1/admin/inspectors/${editingInspector._id}`,
          formData,
          {
            headers: {
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );
        toast.success("Inspector updated successfully!");
      } else {
        response = await axios.post("http://localhost:4000/api/v1/admin/inspectors", formData, {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        });
        toast.success("Inspector created successfully!");
      }

      if (response.data.success) {
        handleCloseModal();
        fetchInspectors();
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Operation failed";
      toast.error(msg);
    }
  };

  const handleEdit = (inspector) => {
    setEditingInspector(inspector);
    setFormData({
      name: inspector.name,
      email: inspector.email,
      password: "",
    });
    setShowModal(true);
  };

  const handleDelete = async (inspectorId) => {
    if (!window.confirm("Are you sure you want to delete this inspector?")) {
      return;
    }

    try {
      const response = await axios.delete(
        `http://localhost:4000/api/v1/admin/inspectors/${inspectorId}`,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        toast.success("Inspector deleted successfully!");
        fetchInspectors();
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Delete failed";
      toast.error(msg);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingInspector(null);
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  if (loading) {
    return (
      <div className="users-loading">
        <p>Loading inspectors...</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h1>Inspectors Management</h1>
          <p>Total Inspectors: {inspectors.length}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <HiOutlinePlus />
          Add Inspector
        </button>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inspectors.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-data">
                  No inspectors found
                </td>
              </tr>
            ) : (
              inspectors.map((inspector) => (
                <tr key={inspector._id}>
                  <td>{inspector.name}</td>
                  <td>{inspector.email}</td>
                  <td>{new Date(inspector.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(inspector)}
                        title="Edit"
                      >
                        <HiOutlinePencil />
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(inspector._id)}
                        title="Delete"
                      >
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingInspector ? "Edit Inspector" : "Add New Inspector"}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                <HiOutlineX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password {editingInspector && "(leave blank to keep current)"}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!editingInspector}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <HiOutlineCheck />
                  {editingInspector ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inspectors;


