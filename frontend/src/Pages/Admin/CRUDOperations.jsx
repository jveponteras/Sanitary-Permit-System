import React from "react";
import { useNavigate } from "react-router-dom";
import { 
  HiOutlineUsers, 
  HiOutlineDocumentText,
  HiOutlineCog,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineEye
} from "react-icons/hi";
import "./CRUDOperations.css";

const CRUDOperations = () => {
  const navigate = useNavigate();

  const crudModules = [
    {
      id: "users",
      title: "Users Management",
      description: "Create, Read, Update, and Delete user accounts",
      icon: HiOutlineUsers,
      color: "#667eea",
      route: "/admin/users",
      operations: [
        { name: "View All Users", icon: HiOutlineEye, action: "view" },
        { name: "Create User", icon: HiOutlinePlus, action: "create" },
        { name: "Update User", icon: HiOutlinePencil, action: "update" },
        { name: "Delete User", icon: HiOutlineTrash, action: "delete" },
      ],
    },
    {
      id: "applications",
      title: "Applications Management",
      description: "Manage and review permit applications",
      icon: HiOutlineDocumentText,
      color: "#764ba2",
      route: "/admin/applications",
      operations: [
        { name: "View Applications", icon: HiOutlineEye, action: "view" },
        { name: "Approve/Reject", icon: HiOutlineCog, action: "manage" },
      ],
    },
  ];

  const handleNavigate = (route) => {
    navigate(route);
  };

  return (
    <div className="crud-operations-page">
      <div className="crud-header">
        <h1>CRUD Operations</h1>
        <p>Manage all system entities and operations</p>
      </div>

      <div className="crud-modules-grid">
        {crudModules.map((module) => {
          const Icon = module.icon;
          return (
            <div key={module.id} className="crud-module-card">
              <div className="module-header" style={{ backgroundColor: `${module.color}20` }}>
                <div className="module-icon" style={{ color: module.color }}>
                  <Icon />
                </div>
                <div className="module-info">
                  <h2>{module.title}</h2>
                  <p>{module.description}</p>
                </div>
              </div>

              <div className="module-operations">
                <h3>Available Operations</h3>
                <div className="operations-list">
                  {module.operations.map((operation, index) => {
                    const OpIcon = operation.icon;
                    return (
                      <div key={index} className="operation-item">
                        <OpIcon />
                        <span>{operation.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                className="module-action-btn"
                style={{ background: `linear-gradient(135deg, ${module.color} 0%, ${module.color}dd 100%)` }}
                onClick={() => handleNavigate(module.route)}
              >
                Go to {module.title}
              </button>
            </div>
          );
        })}
      </div>

      <div className="crud-info">
        <h3>About CRUD Operations</h3>
        <div className="info-grid">
          <div className="info-item">
            <HiOutlinePlus />
            <div>
              <h4>Create</h4>
              <p>Add new records to the system</p>
            </div>
          </div>
          <div className="info-item">
            <HiOutlineEye />
            <div>
              <h4>Read</h4>
              <p>View and search existing records</p>
            </div>
          </div>
          <div className="info-item">
            <HiOutlinePencil />
            <div>
              <h4>Update</h4>
              <p>Modify existing records</p>
            </div>
          </div>
          <div className="info-item">
            <HiOutlineTrash />
            <div>
              <h4>Delete</h4>
              <p>Remove records from the system</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CRUDOperations;

