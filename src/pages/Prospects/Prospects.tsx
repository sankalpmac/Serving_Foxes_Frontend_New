import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";

import {
  createLead,
  deleteLead,
  getLeadById,
  getLeadFilterOptions,
  getLeads,
  getLeadTimeline,
  markLeadRepliesRead,
  updateLead,
} from "../../api/leadApi";
import Tabs from "../../components/common/Tabs";
import DeleteLeadModal from "../../components/Prospects/DeleteLeadModal";
import LeadDetailsPanel from "../../components/Prospects/LeadDetailsPanel";
import LeadFilterPanel from "../../components/Prospects/LeadFilterPanel";
import LeadFormModal from "../../components/Prospects/LeadFormModal";
import LeadPagination from "../../components/Prospects/LeadPagination";
import LeadQuickViews from "../../components/Prospects/LeadQuickViews";
import type { QuickView } from "../../components/Prospects/LeadQuickViews";
import LeadTable from "../../components/Prospects/LeadTable";
import LeadToolbar from "../../components/Prospects/LeadToolbar";
import { useAuth } from "../../context/AuthContext";
import type {
  Lead,
  LeadDetails,
  LeadFilterOptions,
  LeadFilters,
  LeadFormData,
  TimelineEntry,
} from "../../types";
import { handleApiError } from "../../utils/errorHandler";

// No filter chosen ("all" everywhere).
const NO_FILTERS: LeadFilters = {
  assignee: "all",
  callStatus: "all",
  leadStatus: "all",
  source: "all",
  outcome: "all",
  list: "all",
  csvFile: "all",
  contact: "all",
  called: "all",
  added: "all",
  followUp: "all",
};

// An empty Add lead form ("manual" is the old app's default source).
const EMPTY_FORM: LeadFormData = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  jobTitle: "",
  website: "",
  source: "manual",
  notes: "",
};

const SEARCH_DELAY_MS = 300; // wait until typing pauses before searching

const Prospects = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isManager = isAdmin || user?.role === "senior_consultant";

  // ---------- list, search, filters ----------
  const [filters, setFilters] = useState<LeadFilters>(NO_FILTERS);
  const [search, setSearch] = useState(""); // what is in the search box
  const [searchToSend, setSearchToSend] = useState(""); // the same text, once typing has paused
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [showFilters, setShowFilters] = useState(false);
  const [reloadCount, setReloadCount] = useState(0); // add 1 to load the list again after a change

  const [leads, setLeads] = useState<Lead[]>([]);
  const [matching, setMatching] = useState(0);
  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState<LeadFilterOptions | null>(null);

  // ---------- add / edit ----------
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null); // null = form closed
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<LeadFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // ---------- delete ----------
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleting, setDeleting] = useState(false);

  // ---------- details panel ----------
  const [detailsId, setDetailsId] = useState<string | null>(null); // null = panel closed
  const [details, setDetails] = useState<LeadDetails | null>(null);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [loadingTimeline, setLoadingTimeline] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);

  // Load the dropdown choices (callers, lists, CSV files...) and the total. Again after a lead is added or deleted.
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const response = await getLeadFilterOptions();
        setOptions(response.data);
      } catch (error) {
        toast.error(handleApiError(error));
      }
    };

    loadOptions();
  }, [reloadCount]);

  // Search only after the user stops typing for a moment, not on every key.
  useEffect(() => {
    const timer = setTimeout(
      () => setSearchToSend(search.trim()),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  // Load the leads whenever the filters, search, page or page size change, or after a change was saved.
  useEffect(() => {
    let outdated = false; // set when a newer request starts, so an old answer can't overwrite a new one

    const loadLeads = async () => {
      setLoading(true);
      try {
        const response = await getLeads(filters, searchToSend, page, pageSize);
        if (outdated) return;
        setLeads(response.data.leads);
        setMatching(response.data.total);
      } catch (error) {
        if (!outdated) toast.error(handleApiError(error));
      } finally {
        if (!outdated) setLoading(false);
      }
    };

    loadLeads();
    return () => {
      outdated = true;
    };
  }, [filters, searchToSend, page, pageSize, reloadCount]);

  // Load the lead and its timeline when the details panel opens.
  useEffect(() => {
    if (!detailsId) return;

    const loadDetails = async () => {
      setLoadingTimeline(true);
      try {
        const [leadResponse, timelineResponse] = await Promise.all([
          getLeadById(detailsId),
          getLeadTimeline(detailsId),
        ]);
        setDetails(leadResponse.data);
        setTimeline(timelineResponse.data);
      } catch (error) {
        toast.error(handleApiError(error));
      } finally {
        setLoadingTimeline(false);
      }
    };

    loadDetails();
  }, [detailsId]);

  const reloadList = () => setReloadCount((count) => count + 1);

  // ---------- list handlers ----------

  // Any change to what is shown starts again from page 1.
  const handleFilterChange = (name: keyof LeadFilters, value: string) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  // ---------- add / edit handlers ----------

  const openAddForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setFormMode("add");
  };

  const openEditForm = (lead: Lead) => {
    setFormData({
      fullName: lead.fullName ?? "",
      email: lead.email ?? "",
      phone: lead.phone ?? "",
      company: lead.company ?? "",
      jobTitle: lead.jobTitle ?? "",
      website: lead.website ?? "",
      source: lead.source ?? "",
      notes: lead.notes ?? "",
    });
    setEditingId(lead.id);
    setFormMode("edit");
  };

  const closeForm = () => setFormMode(null);

  const handleFormChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response =
        formMode === "edit" && editingId
          ? await updateLead(editingId, formData)
          : await createLead(formData);
      toast.success(response.message);
      setFormMode(null);
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  // ---------- delete handlers ----------

  const openDelete = (lead: Lead) => {
    setLeadToDelete(lead);
    setDeleteStep(1);
  };

  const closeDelete = () => setLeadToDelete(null);

  const handleDelete = async () => {
    if (!leadToDelete) return;
    setDeleting(true);
    try {
      const response = await deleteLead(leadToDelete.id);
      toast.success(response.message);
      setLeadToDelete(null);
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  // ---------- details handlers ----------

  const openDetails = (lead: Lead) => {
    setDetails(null);
    setTimeline([]);
    setDetailsId(lead.id);
  };

  const closeDetails = () => setDetailsId(null);

  const handleMarkRead = async () => {
    if (!detailsId) return;
    setMarkingRead(true);
    try {
      const response = await markLeadRepliesRead(detailsId);
      toast.success(response.message);
      setDetails((current) =>
        current ? { ...current, unreadReplyAt: null } : current,
      );
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setMarkingRead(false);
    }
  };

  // ---------- quick views ----------

  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== "all",
  ).length;

  // A quick view clears everything else and sets one filter.
  const quickView = (
    label: string,
    name: keyof LeadFilters,
    value: string,
  ): QuickView => ({
    label,
    active: filters[name] === value && activeFilterCount === 1,
    onClick: () => {
      setFilters({ ...NO_FILTERS, [name]: value });
      setSearch("");
      setPage(1);
    },
  });

  const quickViews: QuickView[] = [
    quickView("Unassigned", "assignee", "__unassigned__"),
    quickView("To call", "callStatus", "assigned"),
    quickView("Never called", "called", "never"),
    quickView("Needs follow-up", "called", "stale"),
    quickView("Not in any list", "list", "__in_none__"),
    quickView("Added this week", "added", "7"),
  ];

  // caller id -> name, for the "Assigned caller" column
  const callerNames: Record<string, string> = {};
  for (const caller of options?.callers ?? []) {
    callerNames[caller.id] = caller.name;
  }

  const total = options?.total ?? 0;

  return (
    <div>
      {/* More tabs (CSV files, Email lists, ...) come in the next steps */}
      <Tabs
        tabs={[{ value: "leads", label: `Leads (${total.toLocaleString()})` }]}
        activeTab="leads"
        onChange={() => {}}
        fullWidth={false}
      />

      <div className="mt-4 space-y-3">
        <div>
          <LeadToolbar
            search={search}
            onSearchChange={handleSearchChange}
            showFilters={showFilters}
            activeFilterCount={activeFilterCount}
            onToggleFilters={() => setShowFilters(!showFilters)}
            loading={loading}
            matching={matching}
            total={total}
            onAddLead={isAdmin ? openAddForm : undefined}
          />
          <LeadQuickViews views={quickViews} />
          {showFilters && (
            <LeadFilterPanel
              filters={filters}
              options={options}
              onChange={handleFilterChange}
            />
          )}
        </div>

        <LeadTable
          leads={leads}
          loading={loading}
          hasAnyLeads={total > 0}
          callerNames={callerNames}
          canManage={isManager}
          onOpenDetails={openDetails}
          onEdit={openEditForm}
          onDelete={openDelete}
        />

        <LeadPagination
          page={page}
          pageSize={pageSize}
          total={matching}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      <LeadFormModal
        open={formMode !== null}
        mode={formMode ?? "add"}
        formData={formData}
        saving={saving}
        onChange={handleFormChange}
        onSubmit={handleFormSubmit}
        onClose={closeForm}
      />

      <DeleteLeadModal
        lead={leadToDelete}
        step={deleteStep}
        deleting={deleting}
        onContinue={() => setDeleteStep(2)}
        onConfirm={handleDelete}
        onClose={closeDelete}
      />

      <LeadDetailsPanel
        open={detailsId !== null}
        lead={details}
        timeline={timeline}
        loadingTimeline={loadingTimeline}
        markingRead={markingRead}
        onMarkRead={handleMarkRead}
        onClose={closeDetails}
      />
    </div>
  );
};

export default Prospects;
