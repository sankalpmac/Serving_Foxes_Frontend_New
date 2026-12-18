import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";

import { addLeadsToEmailList } from "../../api/emailListApi";
import {
  assignLeads,
  createLead,
  deleteLead,
  getLeadById,
  getLeadFilterOptions,
  getLeads,
  getLeadsByIds,
  getLeadTimeline,
  markLeadRepliesRead,
  pickLeads,
  updateLead,
} from "../../api/leadApi";
import Tabs from "../../components/common/Tabs";
import AddToListModal from "../../components/Prospects/AddToListModal";
import DeleteLeadModal from "../../components/Prospects/DeleteLeadModal";
import LeadDetailsPanel from "../../components/Prospects/LeadDetailsPanel";
import LeadFilterPanel from "../../components/Prospects/LeadFilterPanel";
import LeadFormModal from "../../components/Prospects/LeadFormModal";
import LeadPagination from "../../components/Prospects/LeadPagination";
import LeadPickBar from "../../components/Prospects/LeadPickBar";
import LeadQuickViews from "../../components/Prospects/LeadQuickViews";
import type { QuickView } from "../../components/Prospects/LeadQuickViews";
import LeadSelectionBar from "../../components/Prospects/LeadSelectionBar";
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
import { downloadCsv, leadsToCsvRows } from "../../utils/csv";
import { handleApiError } from "../../utils/errorHandler";
import { LOCKED_MESSAGE } from "../../utils/leadRules";
import CsvImport from "./CsvImport";
import EmailLists from "./EmailLists";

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
const UNASSIGNED = "__unassigned__";
const MAX_PICK = 5000; // most leads "Pick N" can tick at once

const Prospects = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isManager = isAdmin || user?.role === "senior_consultant";
  const [activeTab, setActiveTab] = useState("leads");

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

  // ---------- ticking and assigning (managers) ----------
  const [selected, setSelected] = useState<Record<string, string | null>>({}); // ticked lead id -> its caller
  const [bulkCaller, setBulkCaller] = useState(""); // caller chosen in the selection bar
  const [pickCount, setPickCount] = useState("10");
  const [pickFrom, setPickFrom] = useState(""); // caller chosen in "Pick ... or from"
  const [picking, setPicking] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // ---------- add to list (managers) ----------
  const [addToListOpen, setAddToListOpen] = useState(false);
  const [targetList, setTargetList] = useState(""); // list chosen in "Add to email list"
  const [addingToList, setAddingToList] = useState(false);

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
        // Keep the caller of ticked leads up to date (they may have just been moved)
        setSelected((current) => {
          const next = { ...current };
          for (const lead of response.data.leads) {
            if (lead.id in next) next[lead.id] = lead.assignedTo;
          }
          return next;
        });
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

  // ---------- ticking and assigning handlers ----------

  const toggleLead = (lead: Lead, checked: boolean) => {
    const next = { ...selected };
    if (checked) next[lead.id] = lead.assignedTo;
    else delete next[lead.id];
    setSelected(next);
  };

  // The checkbox in the header ticks or unticks every lead on this page.
  const togglePage = (checked: boolean) => {
    const next = { ...selected };
    for (const lead of leads) {
      if (checked) next[lead.id] = lead.assignedTo;
      else delete next[lead.id];
    }
    setSelected(next);
  };

  const clearSelection = () => {
    setSelected({});
    setBulkCaller("");
    setPickFrom("");
  };

  // "Pick N": tick that many leads (matching the filters on screen) that have no caller, or that belong to one caller.
  const handlePick = async (owner: string) => {
    const count = Math.min(
      MAX_PICK,
      Math.max(1, Number.parseInt(pickCount, 10) || 0),
    );
    setPickFrom(owner === UNASSIGNED ? "" : owner);
    setPicking(true);
    try {
      const response = await pickLeads(filters, searchToSend, owner, count);
      const leadIds = response.data.leadIds;
      if (leadIds.length === 0) {
        toast.info(response.message);
        return;
      }

      const next: Record<string, string | null> = {};
      for (const leadId of leadIds) {
        next[leadId] = owner === UNASSIGNED ? null : owner;
      }
      setSelected(next);
      setBulkCaller("");
      // Show the matching view, so the ticked leads are the ones on screen.
      setFilters({ ...filters, assignee: owner });
      setPage(1);
      toast.success(response.message);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setPicking(false);
    }
  };

  // Gives the leads to a caller (memberId null = takes the caller off).
  // Leads with a follow-up waiting stay with their member; only the Admin is asked whether to move them too.
  const assignMany = async (leadIds: string[], memberId: string | null) => {
    setAssigning(true);
    try {
      const response = await assignLeads(leadIds, memberId);
      let moved = response.data.moved;
      let kept = response.data.locked;

      if (
        kept.length > 0 &&
        isAdmin &&
        window.confirm(
          `${kept.length} of these lead(s) have a follow-up waiting, so they stayed with their member.\n\nMove them too?`,
        )
      ) {
        const overrideResponse = await assignLeads(kept, memberId, true);
        moved += overrideResponse.data.moved;
        kept = [];
      }

      const done = memberId
        ? `${moved} leads assigned`
        : `${moved} leads unassigned`;
      if (kept.length > 0)
        toast.warning(
          `${done} · ${kept.length} kept with their member (follow-up waiting)`,
        );
      else toast.success(done);
      clearSelection();
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setAssigning(false);
    }
  };

  const handleBulkAssign = () => assignMany(Object.keys(selected), bulkCaller);

  const handleUnassign = () => {
    const leadIds = Object.keys(selected).filter((leadId) => selected[leadId]);
    if (!window.confirm(`Remove the caller from ${leadIds.length} lead(s)?`))
      return;
    assignMany(leadIds, null);
  };

  // The caller dropdown in one row.
  const handleRowAssign = async (lead: Lead, memberId: string | null) => {
    try {
      const response = await assignLeads([lead.id], memberId);
      if (response.data.locked.length > 0) {
        if (!isAdmin) {
          toast.error(LOCKED_MESSAGE);
          return;
        }
        const moveAnyway = window.confirm(
          "This lead has a follow-up waiting, so it normally stays with its member until the follow-up is done.\n\nMove it anyway?",
        );
        if (!moveAnyway) {
          toast.error("Kept with its member — follow-up waiting.");
          return;
        }
        await assignLeads([lead.id], memberId, true);
      }
      toast.success("Assignment updated");
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  // ---------- add to list / export handlers ----------

  const handleAddToList = async () => {
    setAddingToList(true);
    try {
      const response = await addLeadsToEmailList(
        targetList,
        Object.keys(selected),
      );
      toast.success(response.message);
      setAddToListOpen(false);
      clearSelection();
      reloadList();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setAddingToList(false);
    }
  };

  // Downloads the ticked leads as a CSV file.
  const handleExportSelection = async () => {
    try {
      const response = await getLeadsByIds(Object.keys(selected));
      downloadCsv("selected-leads.csv", leadsToCsvRows(response.data));
    } catch (error) {
      toast.error(handleApiError(error));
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
    quickView("Unassigned", "assignee", UNASSIGNED),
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
  const callers = options?.callers ?? [];
  const emailLists = options?.emailLists ?? [];

  // Managers also get the Email lists tab (same as the old app)
  const tabs = [{ value: "leads", label: `Leads (${total.toLocaleString()})` }];
  if (isManager)
    tabs.push({ value: "lists", label: `Email lists (${emailLists.length})` });
  const selectedCount = Object.keys(selected).length;
  const withCallerCount = Object.values(selected).filter(Boolean).length;

  return (
    <div>
      {/* More tabs (CSV files, Call assignments, ...) come in the next steps */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        fullWidth={false}
      />

      {activeTab === "lists" && (
        <div className="mt-4">
          <EmailLists onListsChanged={reloadList} />
        </div>
      )}

      <div className={activeTab === "leads" ? "mt-4 space-y-3" : "hidden"}>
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
            importControls={
              isAdmin ? <CsvImport onImported={reloadList} /> : undefined
            }
            selectedCount={selectedCount}
            onAddToList={isManager ? () => setAddToListOpen(true) : undefined}
            onExportSelection={isManager ? handleExportSelection : undefined}
          >
            {isManager && (
              <>
                <LeadPickBar
                  count={pickCount}
                  onCountChange={setPickCount}
                  callers={callers}
                  pickFrom={pickFrom}
                  picking={picking}
                  onPick={handlePick}
                />
                {selectedCount > 0 && (
                  <LeadSelectionBar
                    selectedCount={selectedCount}
                    withCallerCount={withCallerCount}
                    callers={callers}
                    bulkCaller={bulkCaller}
                    onBulkCallerChange={setBulkCaller}
                    assigning={assigning}
                    onAssign={handleBulkAssign}
                    onUnassign={handleUnassign}
                    onClear={clearSelection}
                  />
                )}
              </>
            )}
          </LeadToolbar>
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
          selected={selected}
          onToggle={toggleLead}
          onTogglePage={togglePage}
          onAssign={handleRowAssign}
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

      <AddToListModal
        open={addToListOpen}
        selectedCount={selectedCount}
        lists={emailLists}
        listId={targetList}
        adding={addingToList}
        onListChange={setTargetList}
        onAdd={handleAddToList}
        onClose={() => setAddToListOpen(false)}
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
