import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";

import {
  createEmailList,
  getEmailListLeads,
  getEmailLists,
} from "../../api/emailListApi";
import EmailListCard from "../../components/EmailLists/EmailListCard";
import EmailListPreviewModal from "../../components/EmailLists/EmailListPreviewModal";
import NewEmailListForm from "../../components/EmailLists/NewEmailListForm";
import type { EmailList, ListLead, NewEmailListData } from "../../types";
import { csvFileName, downloadCsv, leadsToCsvRows } from "../../utils/csv";
import { handleApiError } from "../../utils/errorHandler";

interface EmailListsProps {
  onListsChanged: () => void; // tells the Prospects page to reload its list choices
}

const EMPTY_FORM: NewEmailListData = { name: "", description: "" };
const PREVIEW_LIMIT = 200; // View shows the latest 200; Export gets them all

// The "Email lists" tab of Prospects (managers only).
const EmailLists = ({ onListsChanged }: EmailListsProps) => {
  const [lists, setLists] = useState<EmailList[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0); // add 1 to load the lists again

  const [formData, setFormData] = useState<NewEmailListData>(EMPTY_FORM);
  const [creating, setCreating] = useState(false);

  const [previewList, setPreviewList] = useState<EmailList | null>(null); // null = View closed
  const [previewLeads, setPreviewLeads] = useState<ListLead[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [exportingId, setExportingId] = useState<string | null>(null);

  // Load the lists, and again after one is created.
  useEffect(() => {
    const loadLists = async () => {
      try {
        const response = await getEmailLists();
        setLists(response.data);
      } catch (error) {
        toast.error(handleApiError(error));
      } finally {
        setLoading(false);
      }
    };

    loadLists();
  }, [reloadCount]);

  // Load the latest leads of a list when View opens.
  useEffect(() => {
    if (!previewList) return;

    const loadPreview = async () => {
      setPreviewLoading(true);
      try {
        const response = await getEmailListLeads(previewList.id, PREVIEW_LIMIT);
        setPreviewLeads(response.data.leads);
      } catch (error) {
        toast.error(handleApiError(error));
      } finally {
        setPreviewLoading(false);
      }
    };

    loadPreview();
  }, [previewList]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Name the list first.");
      return;
    }
    setCreating(true);
    try {
      const response = await createEmailList(formData);
      toast.success(response.message);
      setFormData(EMPTY_FORM);
      setReloadCount((count) => count + 1);
      onListsChanged();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setCreating(false);
    }
  };

  const openPreview = (list: EmailList) => {
    setPreviewLeads([]);
    setPreviewList(list);
  };

  // Downloads every lead in the list as a CSV file.
  const handleExport = async (list: EmailList) => {
    setExportingId(list.id);
    try {
      const response = await getEmailListLeads(list.id);
      if (response.data.leads.length === 0) {
        toast.error("That list has no leads yet.");
        return;
      }
      downloadCsv(csvFileName(list.name), leadsToCsvRows(response.data.leads));
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <NewEmailListForm
        formData={formData}
        creating={creating}
        onChange={handleChange}
        onSubmit={handleCreate}
      />

      <div className="grid gap-3 md:grid-cols-2">
        {lists.map((list) => (
          <EmailListCard
            key={list.id}
            list={list}
            exporting={exportingId === list.id}
            onView={openPreview}
            onExport={handleExport}
          />
        ))}
        {!loading && lists.length === 0 && (
          <p className="text-sm text-muted-foreground">No lists yet.</p>
        )}
      </div>

      <EmailListPreviewModal
        list={previewList}
        leads={previewLeads}
        loading={previewLoading}
        previewLimit={PREVIEW_LIMIT}
        onClose={() => setPreviewList(null)}
      />
    </div>
  );
};

export default EmailLists;
