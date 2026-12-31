
import React, { useMemo, useRef, useState } from "react";
import "./App.css";

const initialContacts = [
  { email: "sales@company.com", company: "Company Ltd", status: "Delivered" },
  { email: "hr@example.com", company: "Example Inc", status: "Opened" },
  { email: "info@business.com", company: "Business Co", status: "Replied" },
  { email: "contact@firm.com", company: "Firm Group", status: "Bounced" },
  { email: "hello@startup.com", company: "Startup Co", status: "Delivered" },
];

const initialCampaigns = [
  { name: "December Outreach", sent: 1250, replies: 186, status: "Completed" },
  { name: "November Leads", sent: 840, replies: 102, status: "Completed" },
];

const navigation = [
  ["Overview", "▦"],
  ["Upload Files", "⇧"],
  ["Template", "✉"],
  ["Campaign", "➤"],
  ["Tracking", "◎"],
  ["Reports", "▤"],
];

const allowedExtensions = [
  ".xlsx", ".xls", ".pdf", ".doc", ".docx", ".txt",
];

function App() {
  const [active, setActive] = useState("Overview");
  const [contacts, setContacts] = useState(initialContacts);
  const [campaigns, setCampaigns] = useState(initialCampaigns);

  const [files, setFiles] = useState([]);
  const fileRef = useRef(null);

  const [campaignName, setCampaignName] = useState("December Outreach");
  const [subject, setSubject] = useState("Business Collaboration Proposal");

  const [emailBody, setEmailBody] = useState(
    `Hello {{Company Name}},

We would love to explore a business collaboration with your team.

Best Regards,
Your Name`
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const stats = [
    { label: "Total Contacts", value: contacts.length, icon: "♙", color: "blue" },
    { label: "Delivered", value: 1180, icon: "✓", color: "green" },
    { label: "Opened*", value: 720, icon: "✉", color: "yellow" },
    { label: "Replies", value: 186, icon: "↩", color: "purple" },
  ];

  const filteredContacts = useMemo(() => {
    return contacts.filter((contact) => {
      const matchesFilter =
        filter === "All" || contact.status === filter;

      const matchesSearch =
        `${contact.email} ${contact.company}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [contacts, filter, search]);

  // Normal document file upload
  const handleFileUpload = (selectedFiles) => {
    const validFiles = Array.from(selectedFiles).filter((file) => {
      const extension = "." + file.name.split(".").pop().toLowerCase();
      return allowedExtensions.includes(extension);
    });

    if (!validFiles.length) {
      setMessage("Please select PDF, Word, Excel or TXT files.");
      return;
    }

    setFiles((previous) => {
      const existing = new Set(
        previous.map((file) => `${file.name}-${file.size}`)
      );

      return [
        ...previous,
        ...validFiles.filter(
          (file) => !existing.has(`${file.name}-${file.size}`)
        ),
      ];
    });

    setMessage(`${validFiles.length} supported file(s) selected.`);
  };

  const removeFile = (index) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const createCampaign = () => {
    if (!campaignName.trim() || !subject.trim() || !emailBody.trim()) {
      setMessage("Please complete all campaign fields.");
      return;
    }

    setCampaigns((previous) => [
      {
        name: campaignName,
        sent: 0,
        replies: 0,
        status: "Draft",
      },
      ...previous,
    ]);

    setShowPreview(true);
    setMessage("Campaign draft created. No emails were sent.");
  };

  const exportReport = () => {
    const rows = [
      ["Email", "Company", "Status"],
      ...contacts.map((contact) => [
        contact.email,
        contact.company,
        contact.status,
      ]),
    ];

    const content = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([content], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "email-tracking-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const Overview = () => (
    <>
      <div className="page-heading">
        <div>
          <h1>Email Dashboard</h1>
          <p>Monitor your email campaign performance.</p>
        </div>

        <button
          className="primary"
          onClick={() => setActive("Campaign")}
        >
          + New Campaign
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <p>{stat.label}</p>
            <h2>{stat.value.toLocaleString()}</h2>
            <span>Demo dashboard data</span>
          </div>
        ))}
      </div>

      <div className="two-columns">
        <section className="panel">
          <h3>Campaign Performance</h3>

          {[
            ["Delivery Rate", 94, "green"],
            ["Open Rate (estimated)", 61, "yellow"],
            ["Reply Rate", 15, "purple"],
          ].map(([name, value, color]) => (
            <div className="progress-item" key={name}>
              <div className="progress-label">
                <span>{name}</span>
                <b>{value}%</b>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${color}`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </section>

        <section className="panel">
          <h3>Recent Campaigns</h3>

          {campaigns.slice(0, 5).map((campaign, index) => (
            <div className="campaign-row" key={index}>
              <div>
                <b>{campaign.name}</b>
                <p>
                  {campaign.sent.toLocaleString()} sent ·{" "}
                  {campaign.replies} replies
                </p>
              </div>

              <span className={`status ${campaign.status.toLowerCase()}`}>
                {campaign.status}
              </span>
            </div>
          ))}
        </section>
      </div>
    </>
  );

  const UploadFiles = () => (
    <>
      <h1>Upload Files</h1>
      <p>Upload documents containing company email contacts.</p>

      <section className="panel upload-panel">
        <div className="upload-icon">📁</div>

        <h2>Upload Your Documents</h2>

        <p>
          Supported formats: PDF, Word, Excel and TXT.
        </p>

        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept=".xlsx,.xls,.pdf,.doc,.docx,.txt"
          onChange={(event) => {
            handleFileUpload(event.target.files);
            event.target.value = "";
          }}
        />

        <button
          className="primary"
          onClick={() => fileRef.current?.click()}
        >
          + Select Files
        </button>

        <div className="file-list">
          {files.map((file, index) => (
            <div className="campaign-row" key={`${file.name}-${index}`}>
              <div>
                <b>📄 {file.name}</b>
                <p>{(file.size / 1024).toFixed(1)} KB</p>
              </div>

              <button
                className="remove-button"
                onClick={() => removeFile(index)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="notice">
          {files.length} file(s) selected.
          Document content extraction requires a backend or
          appropriate file-reading libraries.
        </div>
      </section>
    </>
  );

  const Template = () => (
    <>
      <h1>Email Template Builder</h1>
      <p>Create and preview your email template.</p>

      <div className="two-columns">
        <section className="panel form-panel">
          <label>Email Subject</label>

          <input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />

          <label>Email Body</label>

          <textarea
            rows="12"
            value={emailBody}
            onChange={(event) => setEmailBody(event.target.value)}
          />

          <p className="muted">
            Variables: {"{{Company Name}}"}, {"{{Email}}"}
          </p>
        </section>

        <section className="panel">
          <h3>Email Preview</h3>

          <div className="email-preview">
            <small>SUBJECT</small>
            <h3>{subject}</h3>
            <hr />

            <p style={{ whiteSpace: "pre-wrap" }}>
              {emailBody
                .replaceAll("{{Company Name}}", "Example Company")
                .replaceAll("{{Email}}", "hello@example.com")}
            </p>
          </div>
        </section>
      </div>
    </>
  );

  const Campaign = () => (
    <>
      <h1>Campaign Manager</h1>
      <p>Configure your email campaign.</p>

      <section className="panel form-panel">
        <label>Campaign Name</label>

        <input
          value={campaignName}
          onChange={(event) => setCampaignName(event.target.value)}
        />

        <label>Email Subject</label>

        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />

        <div className="recipient-box">
          <span>Available Contacts</span>
          <h2>{contacts.length}</h2>
        </div>

        <div className="notice">
          Demo mode: actual email sending is not connected.
        </div>

        <button className="primary" onClick={createCampaign}>
          Prepare Campaign Draft
        </button>

        {showPreview && (
          <div className="notice success">
            Campaign draft successfully created.
            No emails were sent.
          </div>
        )}
      </section>
    </>
  );

  const Tracking = () => (
    <>
      <h1>Email Tracking</h1>
      <p>Monitor contact delivery and reply statuses.</p>

      <section className="panel">
        <div className="table-controls">
          <input
            placeholder="Search email or company..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {[
              "All",
              "Pending",
              "Delivered",
              "Opened",
              "Replied",
              "Bounced",
            ].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Email Address</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.map((contact) => (
                <tr key={contact.email}>
                  <td>{contact.company}</td>
                  <td>{contact.email}</td>
                  <td>
                    <span
                      className={`status ${contact.status.toLowerCase()}`}
                    >
                      {contact.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredContacts.length === 0 && (
            <p className="empty">No matching contacts found.</p>
          )}
        </div>
      </section>
    </>
  );

  const Reports = () => (
    <>
      <h1>Reports & Analytics</h1>
      <p>View your contact status summary.</p>

      <section className="panel">
        <h3>Contact Summary</h3>

        {[
          "Pending",
          "Delivered",
          "Opened",
          "Replied",
          "Bounced",
        ].map((status) => (
          <div className="report-row" key={status}>
            <span>{status}</span>
            <b>
              {contacts.filter(
                (contact) => contact.status === status
              ).length}
            </b>
          </div>
        ))}

        <button className="primary" onClick={exportReport}>
          ↓ Export Contact Report
        </button>
      </section>
    </>
  );

  const pages = {
    Overview,
    "Upload Files": UploadFiles,
    Template,
    Campaign,
    Tracking,
    Reports,
  };

  const ActivePage = pages[active];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✉</div>

          <div>
            <b>MAILTRACK</b>
            <small>EMAIL MANAGEMENT</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {navigation.map(([name, icon]) => (
          <button
            key={name}
            className={`nav-link ${
              active === name ? "active" : ""
            }`}
            onClick={() => {
              setActive(name);
              setMessage("");
            }}
          >
            <span>{icon}</span>
            {name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile-avatar">MT</div>

          <div>
            <b>Admin</b>
            <small>Workspace</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / {active}</span>
          <span className="demo-badge">● UI DEMO</span>
        </header>

        <div className="content">
          {message && (
            <div className="notice">{message}</div>
          )}

          <ActivePage />

          <footer>
            MAILTRACK © 2026 · REACT UI PROTOTYPE
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
