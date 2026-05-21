import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { 
  BookOpen, Film, Users, BookMarked, AlertCircle, 
  Search, ShieldAlert, LogOut, CheckCircle2, 
  Database, FileText, CheckCircle, RefreshCw, Calendar, FileCheck
} from 'lucide-react';

function App() {
  const { user, loading, error: authError, login, logout, getCookie } = useAuth();
  
  // Login credentials states (separate for Admin and User)
  const [loginRole, setLoginRole] = useState('user'); // 'user' or 'admin'
  const [usernameInput, setUsernameInput] = useState('user');
  const [passwordInput, setPasswordInput] = useState('user');

  // Change default input credentials based on role tab selection
  const handleRoleChange = (role) => {
    setLoginRole(role);
    if (role === 'admin') {
      setUsernameInput('adm');
      setPasswordInput('adm');
    } else {
      setUsernameInput('user');
      setPasswordInput('user');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    await login(usernameInput, passwordInput);
  };

  // Main navigation tabs
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'transactions', 'reports', 'maintenance'
  
  // Sub-tabs for sections
  const [activeTxTab, setActiveTxTab] = useState('search'); // 'search', 'issue', 'return', 'fine'
  const [activeReportTab, setActiveReportTab] = useState('books'); // 'books', 'movies', 'memberships', 'active', 'overdue', 'requests'
  const [activeMaintTab, setActiveMaintTab] = useState('membership'); // 'membership', 'inventory', 'users'

  // Transactions State
  const [searchName, setSearchName] = useState('');
  const [searchAuthor, setSearchAuthor] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchMsg, setSearchMsg] = useState('');
  const [searchErr, setSearchErr] = useState('');
  const [selectedBook, setSelectedBook] = useState(null); // Book selected from Search Results to Issue

  // Book Issue Form States
  const [issueBookSerial, setIssueBookSerial] = useState('');
  const [issueBookName, setIssueBookName] = useState('');
  const [issueAuthor, setIssueAuthor] = useState('');
  const [issueMemberId, setIssueMemberId] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [issueReturnDate, setIssueReturnDate] = useState(
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [issueRemarks, setIssueRemarks] = useState('');
  const [issueErr, setIssueErr] = useState('');
  const [issueSuccessMsg, setIssueSuccessMsg] = useState('');
  const [showIssueConfirm, setShowIssueConfirm] = useState(false);

  // Return Book Form States
  const [returnBookSerial, setReturnBookSerial] = useState('');
  const [returnBookName, setReturnBookName] = useState('');
  const [returnAuthor, setReturnAuthor] = useState('');
  const [returnIssueDate, setReturnIssueDate] = useState('');
  const [returnExpectedDate, setReturnExpectedDate] = useState('');
  const [returnActualDate, setReturnActualDate] = useState(new Date().toISOString().split('T')[0]);
  const [returnRemarks, setReturnRemarks] = useState('');
  const [returnErr, setReturnErr] = useState('');
  const [showReturnConfirm, setShowReturnConfirm] = useState(false);

  // Pay Fine Form States
  const [fineCalcData, setFineCalcData] = useState(null);
  const [finePaid, setFinePaid] = useState(false);
  const [fineErr, setFineErr] = useState('');
  const [fineSuccess, setFineSuccess] = useState(false);

  // Library Database Lists
  const [booksList, setBooksList] = useState([]);
  const [moviesList, setMoviesList] = useState([]);
  const [membershipsList, setMembershipsList] = useState([]);
  const [activeIssuesList, setActiveIssuesList] = useState([]);
  const [overdueReturnsList, setOverdueReturnsList] = useState([]);
  const [requestsList, setRequestsList] = useState([]);

  // Maintenance Form States
  // Membership Add/Update
  const [maintMemAction, setMaintMemAction] = useState('add'); // 'add' or 'update'
  const [memFirstName, setMemFirstName] = useState('');
  const [memLastName, setMemLastName] = useState('');
  const [memContactNum, setMemContactNum] = useState('');
  const [memAddress, setMemAddress] = useState('');
  const [memAadhar, setMemAadhar] = useState('');
  const [memStartDate, setMemStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [memEndDate, setMemEndDate] = useState(
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Default 6 months
  );
  const [memDuration, setMemDuration] = useState('6m'); // '6m', '1y', '2y'
  const [maintMemMsg, setMaintMemMsg] = useState('');
  const [maintMemErr, setMaintMemErr] = useState('');
  
  // Membership Update
  const [maintMemSearchId, setMaintMemSearchId] = useState('');
  const [memExtension, setMemExtension] = useState('6m'); // '6m', '1y', '2y'
  const [memRemove, setMemRemove] = useState(false);

  // Books/Movies Add/Update
  const [maintInvAction, setMaintInvAction] = useState('add'); // 'add' or 'update'
  const [invType, setInvType] = useState('Book'); // 'Book' or 'Movie'
  const [invName, setInvName] = useState('');
  const [invAuthor, setInvAuthor] = useState('');
  const [invProcDate, setInvProcDate] = useState(new Date().toISOString().split('T')[0]);
  const [invQty, setInvQty] = useState(1);
  const [invCategory, setInvCategory] = useState('Science');
  const [invCost, setInvCost] = useState(25.00);
  const [maintInvMsg, setMaintInvMsg] = useState('');
  const [maintInvErr, setMaintInvErr] = useState('');

  // Inventory Update
  const [maintInvSerial, setMaintInvSerial] = useState('');
  const [invStatus, setInvStatus] = useState('Available');

  // User Management Form States
  const [userActionOption, setUserActionOption] = useState('new'); // 'new' or 'existing'
  const [userManageName, setUserManageName] = useState('');
  const [userManageUsername, setUserManageUsername] = useState('');
  const [userManageAdmin, setUserManageAdmin] = useState(false);
  const [userManageActive, setUserManageActive] = useState(true);
  const [usersList, setUsersList] = useState([]);
  const [userMaintMsg, setUserMaintMsg] = useState('');
  const [userMaintErr, setUserMaintErr] = useState('');

  // General fetched stats for Home screen
  const [totalBooksCount, setTotalBooksCount] = useState(0);
  const [totalMoviesCount, setTotalMoviesCount] = useState(0);
  const [totalMembersCount, setTotalMembersCount] = useState(0);
  const [activeCheckoutsCount, setActiveCheckoutsCount] = useState(0);
  const [overduesCount, setOverduesCount] = useState(0);

  // Fetch helper lists
  const fetchLibraryData = async () => {
    try {
      // Books List
      const resBooks = await fetch('/api/books/');
      const dataBooks = await resBooks.json();
      if (Array.isArray(dataBooks)) {
        setBooksList(dataBooks);
        setTotalBooksCount(dataBooks.filter(item => item.type === 'Book').length);
        setTotalMoviesCount(dataBooks.filter(item => item.type === 'Movie').length);
      }

      // Memberships
      const resMems = await fetch('/api/memberships/');
      const dataMems = await resMems.json();
      if (Array.isArray(dataMems)) {
        setMembershipsList(dataMems);
        setTotalMembersCount(dataMems.length);
      }

      // Active Issues
      const resIssues = await fetch('/api/reports/active-issues/');
      const dataIssues = await resIssues.json();
      if (Array.isArray(dataIssues)) {
        setActiveIssuesList(dataIssues);
        setActiveCheckoutsCount(dataIssues.length);
      }

      // Overdue Returns
      const resOverdues = await fetch('/api/reports/overdue-returns/');
      const dataOverdues = await resOverdues.json();
      if (Array.isArray(dataOverdues)) {
        setOverdueReturnsList(dataOverdues);
        setOverduesCount(dataOverdues.length);
      }

      // Requests List
      const resReqs = await fetch('/api/reports/issue-requests/');
      const dataReqs = await resReqs.json();
      if (Array.isArray(dataReqs)) {
        setRequestsList(dataReqs);
      }
    } catch (err) {
      console.error('Error fetching library details:', err);
    }
  };

  // Fetch data on login/tab switch
  useEffect(() => {
    if (user) {
      fetchLibraryData();
    }
  }, [user, activeTab, activeReportTab]);

  // Adjust Start/End dates based on membership length selection
  useEffect(() => {
    const start = new Date(memStartDate);
    let months = 6;
    if (memDuration === '1y') months = 12;
    if (memDuration === '2y') months = 24;
    start.setMonth(start.getMonth() + months);
    setMemEndDate(start.toISOString().split('T')[0]);
  }, [memStartDate, memDuration]);

  // Fetch list of users for User Management View
  const fetchUsersList = async () => {
    try {
      const res = await fetch('/api/users-mgmt/');
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsersList(data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  useEffect(() => {
    if (user && activeTab === 'maintenance' && activeMaintTab === 'users') {
      fetchUsersList();
    }
  }, [user, activeTab, activeMaintTab]);

  if (loading) {
    return (
      <div className="auth-container">
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
          <RefreshCw className="animate-spin" size={48} style={{ color: 'var(--color-accent)', margin: '0 auto 20px' }} />
          <h3>Initializing Library Management System...</h3>
        </div>
      </div>
    );
  }

  // --- RENDERING LOGIN SCREEN ---
  if (!user) {
    return (
      <div className="auth-container animate-fade-in">
        <div className="glass-panel auth-card">
          <div className="auth-logo">LIBRIS</div>
          <div className="auth-subtitle">Library Management System</div>
          
          <div className="role-tabs">
            <button 
              className={`role-tab ${loginRole === 'user' ? 'active' : ''}`}
              onClick={() => handleRoleChange('user')}
            >
              Member User
            </button>
            <button 
              className={`role-tab ${loginRole === 'admin' ? 'active' : ''}`}
              onClick={() => handleRoleChange('admin')}
            >
              Administrator
            </button>
          </div>

          {authError && (
            <div className="alert-box danger">
              <AlertCircle size={18} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">User ID / Username</label>
              <input 
                type="text" 
                className="input-field" 
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input 
                type="password" 
                className="input-field" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
              Sign In
            </button>
          </form>

          <div style={{ marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)' }}>
            Demo Accounts — Admin: <strong>adm / adm</strong> | User: <strong>user / user</strong>
          </div>
        </div>
      </div>
    );
  }

  // --- TRANSACTION FUNCTIONS ---
  // Availability Search
  const handleAvailabilitySearch = async (e) => {
    e.preventDefault();
    setSearchErr('');
    setSearchMsg('');
    setSearchResults([]);

    if (!searchName.strip && !searchName && !searchAuthor) {
      setSearchErr('Please enter either a Book Name or Author to search.');
      return;
    }

    try {
      const csrfToken = getCookie('csrftoken');
      const res = await fetch('/api/transactions/search-availability/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken || ''
        },
        body: JSON.stringify({ name: searchName, author: searchAuthor })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data);
        if (data.length === 0) {
          setSearchMsg('No books/movies matching search query were found.');
        }
      } else {
        setSearchErr(data.error || 'Search failed.');
      }
    } catch (err) {
      setSearchErr('Connection error. Could not query server.');
    }
  };

  // Direct checkout routing from search result radio selection
  const handleSelectToCheckout = (book) => {
    setSelectedBook(book);
    setIssueBookSerial(book.serial_no);
    setIssueBookName(book.name);
    setIssueAuthor(book.author);
    
    // Switch to Checkout View
    setActiveTxTab('issue');
  };

  // Book Issue Submit
  const handleBookIssueSubmit = async (e) => {
    e.preventDefault();
    setIssueErr('');
    setIssueSuccessMsg('');

    if (!issueBookSerial || !issueMemberId || !issueDate || !issueReturnDate) {
      setIssueErr('Please fill in all mandatory fields.');
      return;
    }

    try {
      const csrfToken = getCookie('csrftoken');
      const res = await fetch('/api/transactions/issue/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken || ''
        },
        body: JSON.stringify({
          membership_id: issueMemberId,
          serial_no: issueBookSerial,
          issue_date: issueDate,
          return_date: issueReturnDate,
          remarks: issueRemarks
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIssueSuccessMsg('Book checkout transaction completed successfully.');
        setShowIssueConfirm(true);
        // Reset states
        setSelectedBook(null);
        setIssueBookSerial('');
        setIssueBookName('');
        setIssueAuthor('');
        setIssueRemarks('');
        fetchLibraryData();
      } else {
        setIssueErr(data.error || 'Fulfillment error occurred.');
      }
    } catch (err) {
      setIssueErr('Connection error during submission.');
    }
  };

  // Return Book form fetch info
  const handleSelectBookToReturn = (serial) => {
    setReturnBookSerial(serial);
    const activeCheckout = activeIssuesList.find(issue => issue.book === serial || issue.book_details.serial_no === serial);
    if (activeCheckout) {
      setReturnBookName(activeCheckout.book_details.name);
      setReturnAuthor(activeCheckout.book_details.author);
      setReturnIssueDate(activeCheckout.issue_date);
      setReturnExpectedDate(activeCheckout.return_date);
      setReturnErr('');
    }
  };

  // Return Form submit triggers redirection to Pay Fine view
  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setReturnErr('');
    if (!returnBookSerial || !returnActualDate) {
      setReturnErr('Serial Number and Return Date are mandatory.');
      return;
    }

    // Call fine calculator first to populate fine view
    try {
      const csrfToken = getCookie('csrftoken');
      const res = await fetch('/api/transactions/calculate-fine/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken || ''
        },
        body: JSON.stringify({
          serial_no: returnBookSerial,
          actual_return_date: returnActualDate
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFineCalcData({
          ...data,
          actual_return_date: returnActualDate,
          remarks: returnRemarks
        });
        setFinePaid(false);
        setFineErr('');
        setFineSuccess(false);
        // Switch to Pay Fine View
        setActiveTxTab('fine');
      } else {
        setReturnErr(data.error || 'Failed to query active issue record.');
      }
    } catch (err) {
      setReturnErr('Connection failed.');
    }
  };

  // Complete return checkout view
  const handlePayFineConfirm = async (e) => {
    e.preventDefault();
    setFineErr('');
    
    if (fineCalcData.fine_calculated > 0 && !finePaid) {
      setFineErr('The pending fine must be paid (check checkbox) before finalizing return.');
      return;
    }

    try {
      const csrfToken = getCookie('csrftoken');
      const res = await fetch('/api/transactions/return/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken || ''
        },
        body: JSON.stringify({
          serial_no: returnBookSerial,
          actual_return_date: fineCalcData.actual_return_date,
          fine_paid: finePaid,
          remarks: fineCalcData.remarks
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFineSuccess(true);
        // Clear Return Form states
        setReturnBookSerial('');
        setReturnBookName('');
        setReturnAuthor('');
        setReturnIssueDate('');
        setReturnExpectedDate('');
        setReturnRemarks('');
        fetchLibraryData();
      } else {
        setFineErr(data.error || 'Return checkin failed.');
      }
    } catch (err) {
      setFineErr('Connection failure.');
    }
  };

  // --- MAINTENANCE SUBMISSIONS ---
  // Membership Add/Update
  const handleMaintMembership = async (e) => {
    e.preventDefault();
    setMaintMemMsg('');
    setMaintMemErr('');

    const csrfToken = getCookie('csrftoken');

    if (maintMemAction === 'add') {
      if (!memFirstName || !memLastName || !memContactNum || !memAddress || !memAadhar) {
        setMaintMemErr('All fields are required.');
        return;
      }

      // Generate simple random Membership ID
      const newId = 'MEM' + Math.floor(100000 + Math.random() * 900000);

      try {
        const res = await fetch('/api/memberships/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken || ''
          },
          body: JSON.stringify({
            membership_id: newId,
            first_name: memFirstName,
            last_name: memLastName,
            contact_number: memContactNum,
            contact_address: memAddress,
            aadhar_no: memAadhar,
            start_date: memStartDate,
            end_date: memEndDate,
            status: 'Active',
            amount_pending: 0.00
          })
        });
        const data = await res.json();
        if (res.ok) {
          setMaintMemMsg(`Membership ${newId} created successfully!`);
          // Clear states
          setMemFirstName('');
          setMemLastName('');
          setMemContactNum('');
          setMemAddress('');
          setMemAadhar('');
          fetchLibraryData();
        } else {
          setMaintMemErr(JSON.stringify(data));
        }
      } catch (err) {
        setMaintMemErr('Failed to submit membership.');
      }
    } else {
      // Update/Extend Membership
      if (!maintMemSearchId) {
        setMaintMemErr('Membership Number is required to fetch/update details.');
        return;
      }

      try {
        // Retrieve membership details first
        const getRes = await fetch(`/api/memberships/${maintMemSearchId}/`);
        if (!getRes.ok) {
          setMaintMemErr('Membership Number not found.');
          return;
        }
        const membershipData = await getRes.json();

        // Calculate Extension
        const currentEnd = new Date(membershipData.end_date);
        let extMonths = 6;
        if (memExtension === '1y') extMonths = 12;
        if (memExtension === '2y') extMonths = 24;
        currentEnd.setMonth(currentEnd.getMonth() + extMonths);
        const newEndDateStr = currentEnd.toISOString().split('T')[0];

        // Update
        const putRes = await fetch(`/api/memberships/${maintMemSearchId}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken || ''
          },
          body: JSON.stringify({
            ...membershipData,
            end_date: newEndDateStr,
            status: memRemove ? 'Inactive' : 'Active'
          })
        });
        const updateData = await putRes.json();
        if (putRes.ok) {
          setMaintMemMsg(`Membership ${maintMemSearchId} updated successfully. New End Date: ${newEndDateStr}`);
          setMaintMemSearchId('');
          setMemRemove(false);
          fetchLibraryData();
        } else {
          setMaintMemErr('Failed to save update details.');
        }
      } catch (err) {
        setMaintMemErr('Error saving extension.');
      }
    }
  };

  // Books/Movies Inventory Add/Update
  const handleMaintInventory = async (e) => {
    e.preventDefault();
    setMaintInvMsg('');
    setMaintInvErr('');
    const csrfToken = getCookie('csrftoken');

    if (maintInvAction === 'add') {
      if (!invName || !invAuthor || !invProcDate || !invQty || !invCost) {
        setMaintInvErr('All fields are required.');
        return;
      }

      // Generate prefix
      let prefix = 'PD';
      if (invCategory === 'Science') prefix = 'SC';
      else if (invCategory === 'Economics') prefix = 'EC';
      else if (invCategory === 'Fiction') prefix = 'FC';
      else if (invCategory === 'Children') prefix = 'CH';
      
      const typeChar = invType === 'Book' ? 'B' : 'M';

      try {
        let errors = [];
        // Insert qty copies
        for (let i = 0; i < invQty; i++) {
          const serialNo = `${prefix}${typeChar}${Math.floor(100000 + Math.random() * 900000)}`;
          const res = await fetch('/api/books/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRFToken': csrfToken || ''
            },
            body: JSON.stringify({
              serial_no: serialNo,
              name: invName,
              author: invAuthor,
              category: invCategory,
              type: invType,
              status: 'Available',
              cost: invCost,
              procurement_date: invProcDate
            })
          });
          if (!res.ok) {
            const data = await res.json();
            errors.push(data);
          }
        }

        if (errors.length === 0) {
          setMaintInvMsg(`Added ${invQty} copy/copies of "${invName}" successfully!`);
          setInvName('');
          setInvAuthor('');
          fetchLibraryData();
        } else {
          setMaintInvErr('Error encountered saving some inventory items.');
        }
      } catch (err) {
        setMaintInvErr('Inventory addition failed.');
      }
    } else {
      // Update inventory status
      if (!maintInvSerial) {
        setMaintInvErr('Serial Number is required.');
        return;
      }

      try {
        const getRes = await fetch(`/api/books/${maintInvSerial}/`);
        if (!getRes.ok) {
          setMaintInvErr('Serial Number not found.');
          return;
        }
        const itemData = await getRes.json();

        const putRes = await fetch(`/api/books/${maintInvSerial}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken || ''
          },
          body: JSON.stringify({
            ...itemData,
            status: invStatus
          })
        });

        if (putRes.ok) {
          setMaintInvMsg(`Item ${maintInvSerial} updated successfully.`);
          setMaintInvSerial('');
          fetchLibraryData();
        } else {
          setMaintInvErr('Failed to update status.');
        }
      } catch (err) {
        setMaintInvErr('Connection error updating inventory.');
      }
    }
  };

  // User Management
  const handleUserMaintSubmit = async (e) => {
    e.preventDefault();
    setUserMaintMsg('');
    setUserMaintErr('');

    if (!userManageUsername) {
      setUserMaintErr('Username is required.');
      return;
    }

    try {
      const csrfToken = getCookie('csrftoken');
      const res = await fetch('/api/users-mgmt/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken || ''
        },
        body: JSON.stringify({
          option: userActionOption,
          username: userManageUsername,
          name: userManageName,
          is_admin: userManageAdmin,
          is_active: userManageActive
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUserMaintMsg(data.message);
        setUserManageUsername('');
        setUserManageName('');
        setUserManageAdmin(false);
        setUserManageActive(true);
        fetchUsersList();
      } else {
        setUserMaintErr(data.error || 'Save failed.');
      }
    } catch (err) {
      setUserMaintErr('Error connecting to user management APIs.');
    }
  };

  // Product Codes list for Home Screen (directly from specs)
  const productDetails = [
    { from: 'SC(B/M)000001', to: 'SC(B/M)000004', cat: 'Science', prefix: 'SC' },
    { from: 'EC(B/M)000001', to: 'EC(B/M)000004', cat: 'Economics', prefix: 'EC' },
    { from: 'FC(B/M)000001', to: 'FC(B/M)000004', cat: 'Fiction', prefix: 'FC' },
    { from: 'CH(B/M)000001', to: 'CH(B/M)000004', cat: 'Children', prefix: 'CH' },
    { from: 'PD(B/M)000001', to: 'PD(B/M)000004', cat: 'Personal Development', prefix: 'PD' }
  ];

  return (
    <div className="dashboard-layout animate-fade-in">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <BookOpen style={{ color: 'var(--color-accent)' }} size={24} />
          <span className="sidebar-logo">LIBRIS</span>
        </div>

        <div className="user-profile-badge">
          <div className="profile-avatar">
            {user.username.substring(0,2).toUpperCase()}
          </div>
          <div className="profile-info">
            <span className="profile-name">{user.username}</span>
            <span className="profile-role">{user.is_admin ? 'Administrator' : 'Library Member'}</span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <div className="nav-section-title">Explore</div>
            <ul className="nav-list">
              <li>
                <button 
                  className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
                  onClick={() => setActiveTab('home')}
                >
                  <Database size={18} />
                  <span>Overview</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="nav-section-title">Transactions</div>
            <ul className="nav-list">
              <li>
                <button 
                  className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('transactions'); setActiveTxTab('search'); }}
                >
                  <Search size={18} />
                  <span>Borrow & Checkin</span>
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="nav-section-title">Reports</div>
            <ul className="nav-list">
              <li>
                <button 
                  className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('reports'); setActiveReportTab('books'); }}
                >
                  <FileText size={18} />
                  <span>System Records</span>
                </button>
              </li>
            </ul>
          </div>

          {user.is_admin && (
            <div>
              <div className="nav-section-title">Maintenance</div>
              <ul className="nav-list">
                <li>
                  <button 
                    className={`nav-item ${activeTab === 'maintenance' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('maintenance'); setActiveMaintTab('membership'); }}
                  >
                    <ShieldAlert size={18} />
                    <span>Housekeeping</span>
                  </button>
                </li>
              </ul>
            </div>
          )}
        </nav>

        <button onClick={logout} className="btn-secondary logout-btn nav-item">
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </aside>

      {/* MAIN VIEW AREA */}
      <main className="main-content">
        <header className="header-bar">
          <div>
            <h2 className="page-title">
              {activeTab === 'home' && 'Library System Overview'}
              {activeTab === 'transactions' && 'Library Transactions'}
              {activeTab === 'reports' && 'Library System Reports'}
              {activeTab === 'maintenance' && 'System Maintenance & Control'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              Welcome back, <strong>{user.username}</strong>
            </p>
          </div>
          <div className="date-badge">
            <Calendar size={14} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>

        {/* --- VIEW: HOME/OVERVIEW --- */}
        {activeTab === 'home' && (
          <div className="animate-fade-in">
            {/* Quick Metrics */}
            <div className="dashboard-grid">
              <div className="glass-panel metric-card">
                <div className="metric-details">
                  <h4>Books Inventory</h4>
                  <p>{totalBooksCount}</p>
                </div>
                <div className="metric-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-accent)' }}>
                  <BookOpen size={24} />
                </div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-details">
                  <h4>Movie Inventory</h4>
                  <p>{totalMoviesCount}</p>
                </div>
                <div className="metric-icon-wrapper" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--color-info)' }}>
                  <Film size={24} />
                </div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-details">
                  <h4>Registered Members</h4>
                  <p>{totalMembersCount}</p>
                </div>
                <div className="metric-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)' }}>
                  <Users size={24} />
                </div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-details">
                  <h4>Active Checkouts</h4>
                  <p>{activeCheckoutsCount}</p>
                </div>
                <div className="metric-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-warning)' }}>
                  <BookMarked size={24} />
                </div>
              </div>
            </div>

            {/* Product Details Section (from specs) */}
            <div className="glass-panel content-card">
              <h3>Product Code Categories Reference</h3>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Category Code From</th>
                      <th>Category Code To</th>
                      <th>Category Name</th>
                      <th>Database Prefix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productDetails.map((pd, index) => (
                      <tr key={index}>
                        <td><code>{pd.from}</code></td>
                        <td><code>{pd.to}</code></td>
                        <td><strong>{pd.cat}</strong></td>
                        <td><span className="category-code-badge">{pd.prefix}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW: TRANSACTIONS --- */}
        {activeTab === 'transactions' && (
          <div className="glass-panel content-card animate-fade-in">
            {/* Sub Tabs */}
            <div className="sub-tabs-container">
              <button 
                className={`sub-tab ${activeTxTab === 'search' ? 'active' : ''}`}
                onClick={() => setActiveTxTab('search')}
              >
                Is Book Available?
              </button>
              <button 
                className={`sub-tab ${activeTxTab === 'issue' ? 'active' : ''}`}
                onClick={() => setActiveTxTab('issue')}
              >
                Issue Book
              </button>
              <button 
                className={`sub-tab ${activeTxTab === 'return' ? 'active' : ''}`}
                onClick={() => setActiveTxTab('return')}
              >
                Return Book
              </button>
              <button 
                className={`sub-tab ${activeTxTab === 'fine' ? 'active' : ''}`}
                onClick={() => setActiveTxTab('fine')}
                disabled={!fineCalcData}
                style={{ opacity: fineCalcData ? 1 : 0.4, cursor: fineCalcData ? 'pointer' : 'not-allowed' }}
              >
                Pay Fine
              </button>
            </div>

            {/* 1. Transaction Sub-tab: Search */}
            {activeTxTab === 'search' && (
              <div className="animate-fade-in">
                {searchErr && (
                  <div className="alert-box danger">
                    <AlertCircle size={18} />
                    <span>{searchErr}</span>
                  </div>
                )}
                {searchMsg && (
                  <div className="alert-box success">
                    <CheckCircle2 size={18} />
                    <span>{searchMsg}</span>
                  </div>
                )}

                <form onSubmit={handleAvailabilitySearch} style={{ marginBottom: '32px' }}>
                  <div className="grid-2col">
                    <div className="form-group">
                      <label className="form-label">Search Book Name</label>
                      <input 
                        type="text" 
                        placeholder="Enter partial or full book name..."
                        className="input-field"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        list="available-books-list"
                      />
                      <datalist id="available-books-list">
                        {booksList.map(b => <option key={b.serial_no} value={b.name} />)}
                      </datalist>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Search Author</label>
                      <input 
                        type="text" 
                        placeholder="Enter author name..."
                        className="input-field"
                        value={searchAuthor}
                        onChange={(e) => setSearchAuthor(e.target.value)}
                        list="available-authors-list"
                      />
                      <datalist id="available-authors-list">
                        {Array.from(new Set(booksList.map(b => b.author))).map((auth, idx) => (
                          <option key={idx} value={auth} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                  <div className="button-row">
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                      Search Availability
                    </button>
                  </div>
                </form>

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div>
                    <h4>Search Results</h4>
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Serial Number</th>
                            <th>Book/Movie Name</th>
                            <th>Author / Director</th>
                            <th>Type</th>
                            <th>Available</th>
                            <th>Select to Issue</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResults.map((book) => (
                            <tr key={book.serial_no}>
                              <td><code>{book.serial_no}</code></td>
                              <td><strong>{book.name}</strong></td>
                              <td>{book.author}</td>
                              <td>{book.type}</td>
                              <td>
                                <span className={`status-badge ${book.status.toLowerCase()}`}>
                                  {book.status === 'Available' ? 'Y' : 'N'}
                                </span>
                              </td>
                              <td>
                                {book.status === 'Available' ? (
                                  <label className="checkbox-field-wrapper" style={{ justifyContent: 'center' }}>
                                    <input 
                                      type="radio" 
                                      name="select-issue" 
                                      className="checkbox-input"
                                      checked={selectedBook?.serial_no === book.serial_no}
                                      onChange={() => handleSelectToCheckout(book)}
                                    />
                                  </label>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)' }}>Unavailable</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. Transaction Sub-tab: Issue Book */}
            {activeTxTab === 'issue' && (
              <div className="animate-fade-in">
                {showIssueConfirm ? (
                  <div className="glass-panel confirmation-card animate-fade-in">
                    <div className="confirmation-icon">
                      <CheckCircle size={40} />
                    </div>
                    <div className="confirmation-title">Transaction Completed Successfully</div>
                    <div className="confirmation-desc">
                      The item checkout operation is logged in the system records. The book is due back within 15 days.
                    </div>
                    <button 
                      onClick={() => { setShowIssueConfirm(false); setActiveTxTab('search'); }} 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '12px 32px' }}
                    >
                      Search More Items
                    </button>
                  </div>
                ) : (
                  <div>
                    {issueErr && (
                      <div className="alert-box danger">
                        <AlertCircle size={18} />
                        <span>{issueErr}</span>
                      </div>
                    )}
                    
                    {selectedBook && (
                      <div className="alert-box success">
                        <CheckCircle2 size={18} />
                        <span>Selected item: <strong>{selectedBook.name}</strong> ({selectedBook.serial_no}). Fill in membership details to finalize issue.</span>
                      </div>
                    )}

                    <form onSubmit={handleBookIssueSubmit}>
                      <div className="grid-2col">
                        <div className="form-group">
                          <label className="form-label">Book Name (Serial Number) *</label>
                          <select 
                            className="input-field"
                            value={issueBookSerial}
                            onChange={(e) => {
                              const b = booksList.find(x => x.serial_no === e.target.value);
                              if (b) {
                                setIssueBookSerial(b.serial_no);
                                setIssueBookName(b.name);
                                setIssueAuthor(b.author);
                              } else {
                                setIssueBookSerial('');
                                setIssueBookName('');
                                setIssueAuthor('');
                              }
                            }}
                            required
                          >
                            <option value="">-- Choose Available Book/Movie --</option>
                            {booksList.filter(b => b.status === 'Available').map(b => (
                              <option key={b.serial_no} value={b.serial_no}>
                                {b.name} ({b.serial_no})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Author Name (Read-Only)</label>
                          <input 
                            type="text" 
                            className="input-field" 
                            value={issueAuthor} 
                            disabled
                            style={{ opacity: 0.7 }}
                          />
                        </div>
                      </div>

                      <div className="grid-2col" style={{ marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Membership ID *</label>
                          <select 
                            className="input-field"
                            value={issueMemberId}
                            onChange={(e) => setIssueMemberId(e.target.value)}
                            required
                          >
                            <option value="">-- Select Member ID --</option>
                            {membershipsList.filter(m => m.status === 'Active').map(m => (
                              <option key={m.membership_id} value={m.membership_id}>
                                {m.membership_id} - {m.first_name} {m.last_name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Remarks (Optional)</label>
                          <input 
                            type="text" 
                            className="input-field" 
                            value={issueRemarks}
                            onChange={(e) => setIssueRemarks(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid-2col" style={{ marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Issue Date *</label>
                          <input 
                            type="date" 
                            className="input-field"
                            value={issueDate}
                            onChange={(e) => {
                              setIssueDate(e.target.value);
                              // Auto calculate 15 days return date
                              const start = new Date(e.target.value);
                              const end = new Date(start.getTime() + 15 * 24 * 60 * 60 * 1000);
                              setIssueReturnDate(end.toISOString().split('T')[0]);
                            }}
                            min={new Date().toISOString().split('T')[0]}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Return Date (Max 15 days) *</label>
                          <input 
                            type="date" 
                            className="input-field"
                            value={issueReturnDate}
                            onChange={(e) => setIssueReturnDate(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="button-row">
                        <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                          Confirm Issue Book
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* 3. Transaction Sub-tab: Return Book */}
            {activeTxTab === 'return' && (
              <div className="animate-fade-in">
                {returnErr && (
                  <div className="alert-box danger">
                    <AlertCircle size={18} />
                    <span>{returnErr}</span>
                  </div>
                )}

                <form onSubmit={handleReturnSubmit}>
                  <div className="grid-2col">
                    <div className="form-group">
                      <label className="form-label">Select Issued Book (Serial Number) *</label>
                      <select 
                        className="input-field"
                        value={returnBookSerial}
                        onChange={(e) => handleSelectBookToReturn(e.target.value)}
                        required
                      >
                        <option value="">-- Choose Checked Out Item --</option>
                        {activeIssuesList.map(issue => (
                          <option key={issue.id} value={issue.book_details.serial_no}>
                            {issue.book_details.name} ({issue.book_details.serial_no})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Author Name (Read-Only)</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={returnAuthor} 
                        disabled
                        style={{ opacity: 0.7 }}
                      />
                    </div>
                  </div>

                  <div className="grid-2col" style={{ marginTop: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">Issue Date (Read-Only)</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={returnIssueDate} 
                        disabled
                        style={{ opacity: 0.7 }}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Expected Return Date (Read-Only)</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={returnExpectedDate} 
                        disabled
                        style={{ opacity: 0.7 }}
                      />
                    </div>
                  </div>

                  <div className="grid-2col" style={{ marginTop: '16px' }}>
                    <div className="form-group">
                      <label className="form-label">Actual Return Date *</label>
                      <input 
                        type="date" 
                        className="input-field"
                        value={returnActualDate}
                        onChange={(e) => setReturnActualDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Remarks (Optional)</label>
                      <input 
                        type="text" 
                        className="input-field"
                        value={returnRemarks}
                        onChange={(e) => setReturnRemarks(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="button-row">
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                      Proceed to Pay Fine
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 4. Transaction Sub-tab: Pay Fine */}
            {activeTxTab === 'fine' && fineCalcData && (
              <div className="animate-fade-in">
                {fineSuccess ? (
                  <div className="glass-panel confirmation-card animate-fade-in">
                    <div className="confirmation-icon">
                      <CheckCircle size={40} />
                    </div>
                    <div className="confirmation-title">Transaction Completed Successfully</div>
                    <div className="confirmation-desc">
                      The book return transaction and fine audits are processed successfully. The inventory status has been restored.
                    </div>
                    <button 
                      onClick={() => { setFineCalcData(null); setActiveTxTab('search'); }} 
                      className="btn-primary" 
                      style={{ width: 'auto', padding: '12px 32px' }}
                    >
                      Home / Search
                    </button>
                  </div>
                ) : (
                  <div>
                    {fineErr && (
                      <div className="alert-box danger">
                        <AlertCircle size={18} />
                        <span>{fineErr}</span>
                      </div>
                    )}

                    <h4 style={{ marginBottom: '16px' }}>Fine Payment Details</h4>
                    <div className="fine-calc-display">
                      <div className="fine-row">
                        <span>Book / Movie Name</span>
                        <strong>{fineCalcData.book_name}</strong>
                      </div>
                      <div className="fine-row">
                        <span>Author / Director</span>
                        <span>{fineCalcData.author}</span>
                      </div>
                      <div className="fine-row">
                        <span>Membership Borrowed By</span>
                        <span><code>{fineCalcData.membership_id}</code></span>
                      </div>
                      <div className="fine-row">
                        <span>Checkout Date</span>
                        <span>{fineCalcData.issue_date}</span>
                      </div>
                      <div className="fine-row">
                        <span>Due Return Date</span>
                        <span>{fineCalcData.expected_return}</span>
                      </div>
                      <div className="fine-row">
                        <span>Actual Checked In Date</span>
                        <span>{fineCalcData.actual_return_date}</span>
                      </div>
                      <div className="fine-row">
                        <span>Days Overdue</span>
                        <span style={{ color: fineCalcData.overdue_days > 0 ? 'var(--color-danger)' : 'inherit' }}>
                          {fineCalcData.overdue_days} days
                        </span>
                      </div>
                      <div className="fine-row highlighted">
                        <span>Fine Calculated</span>
                        <span className="fine-val">Rs. {fineCalcData.fine_calculated.toFixed(2)}</span>
                      </div>
                    </div>

                    <form onSubmit={handlePayFineConfirm}>
                      {fineCalcData.fine_calculated > 0 && (
                        <div className="form-group" style={{ marginBottom: '24px' }}>
                          <label className="checkbox-field-wrapper">
                            <input 
                              type="checkbox" 
                              className="checkbox-input"
                              checked={finePaid}
                              onChange={(e) => setFinePaid(e.target.checked)}
                              required
                            />
                            <span>I confirm that the fine of <strong>Rs. {fineCalcData.fine_calculated.toFixed(2)}</strong> was paid by the library member.</span>
                          </label>
                        </div>
                      )}

                      <div className="button-row">
                        <button 
                          type="button" 
                          onClick={() => setActiveTxTab('return')}
                          className="btn-secondary"
                        >
                          Cancel / Back
                        </button>
                        <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                          Confirm checkin Return
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* --- VIEW: REPORTS --- */}
        {activeTab === 'reports' && (
          <div className="glass-panel content-card animate-fade-in">
            {/* Sub Tabs */}
            <div className="sub-tabs-container">
              <button 
                className={`sub-tab ${activeReportTab === 'books' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('books')}
              >
                Master List of Books
              </button>
              <button 
                className={`sub-tab ${activeReportTab === 'movies' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('movies')}
              >
                Master List of Movies
              </button>
              <button 
                className={`sub-tab ${activeReportTab === 'memberships' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('memberships')}
              >
                Master List of Memberships
              </button>
              <button 
                className={`sub-tab ${activeReportTab === 'active' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('active')}
              >
                Active Issues
              </button>
              <button 
                className={`sub-tab ${activeReportTab === 'overdue' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('overdue')}
              >
                Overdue Returns
              </button>
              <button 
                className={`sub-tab ${activeReportTab === 'requests' ? 'active' : ''}`}
                onClick={() => setActiveReportTab('requests')}
              >
                Issue Requests
              </button>
            </div>

            {/* List Reports */}
            <div className="animate-fade-in">
              {activeReportTab === 'books' && (
                <div>
                  <h4>Master List of Books</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Serial No</th>
                          <th>Book Name</th>
                          <th>Author Name</th>
                          <th>Category</th>
                          <th>Status</th>
                          <th>Cost</th>
                          <th>Procurement Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {booksList.filter(item => item.type === 'Book').map(item => (
                          <tr key={item.serial_no}>
                            <td><code>{item.serial_no}</code></td>
                            <td><strong>{item.name}</strong></td>
                            <td>{item.author}</td>
                            <td>{item.category}</td>
                            <td>
                              <span className={`status-badge ${item.status.toLowerCase()}`}>
                                {item.status}
                              </span>
                            </td>
                            <td>Rs. {item.cost}</td>
                            <td>{item.procurement_date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeReportTab === 'movies' && (
                <div>
                  <h4>Master List of Movies</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Serial No</th>
                          <th>Movie Name</th>
                          <th>Director Name</th>
                          <th>Category</th>
                          <th>Status</th>
                          <th>Cost</th>
                          <th>Procurement Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {booksList.filter(item => item.type === 'Movie').map(item => (
                          <tr key={item.serial_no}>
                            <td><code>{item.serial_no}</code></td>
                            <td><strong>{item.name}</strong></td>
                            <td>{item.author}</td>
                            <td>{item.category}</td>
                            <td>
                              <span className={`status-badge ${item.status.toLowerCase()}`}>
                                {item.status}
                              </span>
                            </td>
                            <td>Rs. {item.cost}</td>
                            <td>{item.procurement_date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeReportTab === 'memberships' && (
                <div>
                  <h4>Master List of Memberships</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Membership ID</th>
                          <th>Member Name</th>
                          <th>Contact Info</th>
                          <th>Address</th>
                          <th>Aadhar Card No</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Status</th>
                          <th>Fines Outstanding</th>
                        </tr>
                      </thead>
                      <tbody>
                        {membershipsList.map(member => (
                          <tr key={member.membership_id}>
                            <td><code>{member.membership_id}</code></td>
                            <td><strong>{member.first_name} {member.last_name}</strong></td>
                            <td>{member.contact_number}</td>
                            <td>{member.contact_address}</td>
                            <td>{member.aadhar_no}</td>
                            <td>{member.start_date}</td>
                            <td>{member.end_date}</td>
                            <td>
                              <span className={`status-badge ${member.status.toLowerCase()}`}>
                                {member.status}
                              </span>
                            </td>
                            <td style={{ color: member.amount_pending > 0 ? 'var(--color-danger)' : 'inherit' }}>
                              Rs. {member.amount_pending}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeReportTab === 'active' && (
                <div>
                  <h4>Active Checked Out Items</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Serial No</th>
                          <th>Book/Movie Name</th>
                          <th>Membership ID</th>
                          <th>Member Name</th>
                          <th>Checkout Date</th>
                          <th>Expected Return Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeIssuesList.map(issue => (
                          <tr key={issue.id}>
                            <td><code>{issue.book_details.serial_no}</code></td>
                            <td><strong>{issue.book_details.name}</strong></td>
                            <td><code>{issue.membership_details.membership_id}</code></td>
                            <td>{issue.membership_details.first_name} {issue.membership_details.last_name}</td>
                            <td>{issue.issue_date}</td>
                            <td>{issue.return_date}</td>
                          </tr>
                        ))}
                        {activeIssuesList.length === 0 && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items currently issued.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeReportTab === 'overdue' && (
                <div>
                  <h4>Overdue Returns & Pending Fines</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Serial No</th>
                          <th>Book Name</th>
                          <th>Membership ID</th>
                          <th>Checkout Date</th>
                          <th>Due Return Date</th>
                          <th>Overdue Days</th>
                          <th>Estimated Fine</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overdueReturnsList.map(issue => (
                          <tr key={issue.id}>
                            <td><code>{issue.serial_no}</code></td>
                            <td><strong>{issue.name}</strong></td>
                            <td><code>{issue.membership_id}</code></td>
                            <td>{issue.issue_date}</td>
                            <td>{issue.return_date}</td>
                            <td style={{ color: 'var(--color-danger)' }}>{issue.overdue_days} days</td>
                            <td style={{ color: 'var(--color-danger)', fontWeight: '600' }}>Rs. {issue.fine_calculated.toFixed(2)}</td>
                          </tr>
                        ))}
                        {overdueReturnsList.length === 0 && (
                          <tr>
                            <td colSpan="7" style={{ textAlign: 'center', color: 'var(--color-success)' }}>No overdue checkouts found!</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeReportTab === 'requests' && (
                <div>
                  <h4>Pending Checkout Requests</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Membership ID</th>
                          <th>Name of Book/Movie</th>
                          <th>Requested Date</th>
                          <th>Status</th>
                          <th>Fulfillment Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {requestsList.map(req => (
                          <tr key={req.id}>
                            <td><code>{req.membership_details.membership_id}</code></td>
                            <td><strong>{req.book_details.name}</strong></td>
                            <td>{req.requested_date}</td>
                            <td>
                              <span className={`status-badge ${req.status.toLowerCase()}`}>
                                {req.status}
                              </span>
                            </td>
                            <td>{req.fulfilled_date || '—'}</td>
                          </tr>
                        ))}
                        {requestsList.length === 0 && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No requests logged in the system.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- VIEW: MAINTENANCE --- */}
        {activeTab === 'maintenance' && user.is_admin && (
          <div className="glass-panel content-card animate-fade-in">
            {/* Sub Tabs */}
            <div className="sub-tabs-container">
              <button 
                className={`sub-tab ${activeMaintTab === 'membership' ? 'active' : ''}`}
                onClick={() => { setActiveMaintTab('membership'); setMaintMemMsg(''); setMaintMemErr(''); }}
              >
                Membership Controls
              </button>
              <button 
                className={`sub-tab ${activeMaintTab === 'inventory' ? 'active' : ''}`}
                onClick={() => { setActiveMaintTab('inventory'); setMaintInvMsg(''); setMaintInvErr(''); }}
              >
                Inventory (Books/Movies)
              </button>
              <button 
                className={`sub-tab ${activeMaintTab === 'users' ? 'active' : ''}`}
                onClick={() => { setActiveMaintTab('users'); setUserMaintMsg(''); setUserMaintErr(''); }}
              >
                User Login Accounts
              </button>
            </div>

            {/* 1. Maintenance: Memberships */}
            {activeMaintTab === 'membership' && (
              <div className="animate-fade-in">
                {maintMemMsg && <div className="alert-box success"><CheckCircle2 size={18} /><span>{maintMemMsg}</span></div>}
                {maintMemErr && <div className="alert-box danger"><AlertCircle size={18} /><span>{maintMemErr}</span></div>}

                <div className="role-tabs" style={{ maxWidth: '280px', marginBottom: '24px' }}>
                  <button className={`role-tab ${maintMemAction === 'add' ? 'active' : ''}`} onClick={() => setMaintMemAction('add')}>Add Member</button>
                  <button className={`role-tab ${maintMemAction === 'update' ? 'active' : ''}`} onClick={() => setMaintMemAction('update')}>Update Member</button>
                </div>

                <form onSubmit={handleMaintMembership}>
                  {maintMemAction === 'add' ? (
                    <div>
                      <div className="grid-2col">
                        <div className="form-group">
                          <label className="form-label">First Name *</label>
                          <input type="text" className="input-field" value={memFirstName} onChange={(e) => setMemFirstName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Last Name *</label>
                          <input type="text" className="input-field" value={memLastName} onChange={(e) => setMemLastName(e.target.value)} required />
                        </div>
                      </div>
                      
                      <div className="grid-2col" style={{ marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Contact Number *</label>
                          <input type="text" className="input-field" value={memContactNum} onChange={(e) => setMemContactNum(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Aadhar Card No *</label>
                          <input type="text" className="input-field" value={memAadhar} onChange={(e) => setMemAadhar(e.target.value)} required />
                        </div>
                      </div>

                      <div className="form-group" style={{ marginTop: '16px' }}>
                        <label className="form-label">Contact Address *</label>
                        <textarea className="input-field" rows="2" value={memAddress} onChange={(e) => setMemAddress(e.target.value)} required />
                      </div>

                      <div className="grid-2col" style={{ marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Start Date *</label>
                          <input type="date" className="input-field" value={memStartDate} onChange={(e) => setMemStartDate(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Membership Duration *</label>
                          <div className="radio-options-group">
                            <label className="radio-option">
                              <input type="radio" name="duration" value="6m" checked={memDuration === '6m'} onChange={() => setMemDuration('6m')} />
                              <span>6 Months</span>
                            </label>
                            <label className="radio-option">
                              <input type="radio" name="duration" value="1y" checked={memDuration === '1y'} onChange={() => setMemDuration('1y')} />
                              <span>1 Year</span>
                            </label>
                            <label className="radio-option">
                              <input type="radio" name="duration" value="2y" checked={memDuration === '2y'} onChange={() => setMemDuration('2y')} />
                              <span>2 Years</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="grid-2col">
                        <div className="form-group">
                          <label className="form-label">Membership Number *</label>
                          <select 
                            className="input-field"
                            value={maintMemSearchId}
                            onChange={(e) => setMaintMemSearchId(e.target.value)}
                            required
                          >
                            <option value="">-- Choose Member ID --</option>
                            {membershipsList.map(m => (
                              <option key={m.membership_id} value={m.membership_id}>
                                {m.membership_id} - {m.first_name} {m.last_name} ({m.status})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Membership Extension *</label>
                          <div className="radio-options-group">
                            <label className="radio-option">
                              <input type="radio" name="ext" value="6m" checked={memExtension === '6m'} onChange={() => setMemExtension('6m')} />
                              <span>6 Months</span>
                            </label>
                            <label className="radio-option">
                              <input type="radio" name="ext" value="1y" checked={memExtension === '1y'} onChange={() => setMemExtension('1y')} />
                              <span>1 Year</span>
                            </label>
                            <label className="radio-option">
                              <input type="radio" name="ext" value="2y" checked={memExtension === '2y'} onChange={() => setMemExtension('2y')} />
                              <span>2 Years</span>
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group" style={{ marginTop: '16px' }}>
                        <label className="checkbox-field-wrapper">
                          <input type="checkbox" className="checkbox-input" checked={memRemove} onChange={(e) => setMemRemove(e.target.checked)} />
                          <span>Cancel / Deactivate Membership</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="button-row">
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                      {maintMemAction === 'add' ? 'Confirm Add Membership' : 'Update Membership'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 2. Maintenance: Inventory */}
            {activeMaintTab === 'inventory' && (
              <div className="animate-fade-in">
                {maintInvMsg && <div className="alert-box success"><CheckCircle2 size={18} /><span>{maintInvMsg}</span></div>}
                {maintInvErr && <div className="alert-box danger"><AlertCircle size={18} /><span>{maintInvErr}</span></div>}

                <div className="role-tabs" style={{ maxWidth: '280px', marginBottom: '24px' }}>
                  <button className={`role-tab ${maintInvAction === 'add' ? 'active' : ''}`} onClick={() => setMaintInvAction('add')}>Add Item</button>
                  <button className={`role-tab ${maintInvAction === 'update' ? 'active' : ''}`} onClick={() => setMaintInvAction('update')}>Update Status</button>
                </div>

                <form onSubmit={handleMaintInventory}>
                  {maintInvAction === 'add' ? (
                    <div>
                      <div className="grid-2col">
                        <div className="form-group">
                          <label className="form-label">Item Type *</label>
                          <div className="radio-options-group">
                            <label className="radio-option">
                              <input type="radio" name="itype" value="Book" checked={invType === 'Book'} onChange={() => setInvType('Book')} />
                              <span>Book</span>
                            </label>
                            <label className="radio-option">
                              <input type="radio" name="itype" value="Movie" checked={invType === 'Movie'} onChange={() => setInvType('Movie')} />
                              <span>Movie</span>
                            </label>
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Category *</label>
                          <select className="input-field" value={invCategory} onChange={(e) => setInvCategory(e.target.value)} required>
                            <option value="Science">Science</option>
                            <option value="Economics">Economics</option>
                            <option value="Fiction">Fiction</option>
                            <option value="Children">Children</option>
                            <option value="Personal Development">Personal Development</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid-2col" style={{ marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Book/Movie Name *</label>
                          <input type="text" className="input-field" value={invName} onChange={(e) => setInvName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Author / Director *</label>
                          <input type="text" className="input-field" value={invAuthor} onChange={(e) => setInvAuthor(e.target.value)} required />
                        </div>
                      </div>

                      <div className="grid-3col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginTop: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Procurement Date *</label>
                          <input type="date" className="input-field" value={invProcDate} onChange={(e) => setInvProcDate(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Item Cost (Rs.) *</label>
                          <input type="number" step="0.01" className="input-field" value={invCost} onChange={(e) => setInvCost(parseFloat(e.target.value))} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Quantity / Copies *</label>
                          <input type="number" min="1" className="input-field" value={invQty} onChange={(e) => setInvQty(parseInt(e.target.value))} required />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="grid-2col">
                        <div className="form-group">
                          <label className="form-label">Select Book/Movie (Serial Number) *</label>
                          <select 
                            className="input-field"
                            value={maintInvSerial}
                            onChange={(e) => setMaintInvSerial(e.target.value)}
                            required
                          >
                            <option value="">-- Choose Inventory Item --</option>
                            {booksList.map(item => (
                              <option key={item.serial_no} value={item.serial_no}>
                                {item.serial_no} - {item.name} ({item.status})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Status *</label>
                          <select className="input-field" value={invStatus} onChange={(e) => setInvStatus(e.target.value)} required>
                            <option value="Available">Available</option>
                            <option value="Issued">Issued</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="button-row">
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                      {maintInvAction === 'add' ? 'Confirm Inventory Addition' : 'Update Inventory Status'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 3. Maintenance: Users */}
            {activeMaintTab === 'users' && (
              <div className="animate-fade-in">
                {userMaintMsg && <div className="alert-box success"><CheckCircle2 size={18} /><span>{userMaintMsg}</span></div>}
                {userMaintErr && <div className="alert-box danger"><AlertCircle size={18} /><span>{userMaintErr}</span></div>}

                <div className="role-tabs" style={{ maxWidth: '280px', marginBottom: '24px' }}>
                  <button className={`role-tab ${userActionOption === 'new' ? 'active' : ''}`} onClick={() => setUserActionOption('new')}>Add User Profile</button>
                  <button className={`role-tab ${userActionOption === 'existing' ? 'active' : ''}`} onClick={() => setUserActionOption('existing')}>Modify Permissions</button>
                </div>

                <form onSubmit={handleUserMaintSubmit}>
                  <div className="grid-2col">
                    <div className="form-group">
                      {userActionOption === 'new' ? (
                        <>
                          <label className="form-label">User ID / Username *</label>
                          <input type="text" className="input-field" placeholder="Enter username..." value={userManageUsername} onChange={(e) => setUserManageUsername(e.target.value)} required />
                        </>
                      ) : (
                        <>
                          <label className="form-label">Select User Account *</label>
                          <select 
                            className="input-field" 
                            value={userManageUsername}
                            onChange={(e) => {
                              setUserManageUsername(e.target.value);
                              const u = usersList.find(x => x.username === e.target.value);
                              if (u) {
                                setUserManageName(u.first_name || '');
                                setUserManageAdmin(u.is_admin);
                                setUserManageActive(u.is_active || u.is_staff);
                              }
                            }}
                            required
                          >
                            <option value="">-- Choose User --</option>
                            {usersList.map(u => <option key={u.id} value={u.username}>{u.username} ({u.is_admin ? 'Admin' : 'User'})</option>)}
                          </select>
                        </>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">User Full Name *</label>
                      <input type="text" className="input-field" placeholder="Enter name..." value={userManageName} onChange={(e) => setUserManageName(e.target.value)} required />
                    </div>
                  </div>

                  <div className="radio-options-group" style={{ gap: '48px', padding: '16px 0' }}>
                    <label className="checkbox-field-wrapper">
                      <input type="checkbox" className="checkbox-input" checked={userManageActive} onChange={(e) => setUserManageActive(e.target.checked)} />
                      <span>Active Status</span>
                    </label>
                    <label className="checkbox-field-wrapper">
                      <input type="checkbox" className="checkbox-input" checked={userManageAdmin} onChange={(e) => setUserManageAdmin(e.target.checked)} />
                      <span>Admin Access Rights</span>
                    </label>
                  </div>

                  <div className="button-row">
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '12px 32px' }}>
                      {userActionOption === 'new' ? 'Create Login User' : 'Save Update Details'}
                    </button>
                  </div>
                </form>

                {/* Users List Grid */}
                <div style={{ marginTop: '32px' }}>
                  <h4>Current User Accounts</h4>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>Full Name</th>
                          <th>Staff Access</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersList.map(u => (
                          <tr key={u.id}>
                            <td><code>{u.username}</code></td>
                            <td><strong>{u.first_name || 'System Account'}</strong></td>
                            <td>
                              <span className={`status-badge ${u.is_staff || u.is_admin ? 'active' : 'inactive'}`}>
                                {u.is_staff || u.is_admin ? 'Granted' : 'Blocked'}
                              </span>
                            </td>
                            <td>{u.is_admin ? 'Admin' : 'Regular User'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
