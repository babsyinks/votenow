import Block from "components/ui/Block";
import ToastMessage from "components/ui/ToastMessage";
import AdminDataToolTipsBtnsList from "features/admin/components/AdminDataToolTipsBtnsList";
import AdminFormDetails from "features/admin/components/AdminFormDetails";
import AdminElectionSetup from "features/admin/components/AdminElectionSetup";
import { userIsAdmin } from "features/auth/userAuthSlice";
import { useAxios } from "hooks/useAxios";
import { useToastMessage } from "hooks/useToastMessage";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import Container from "layout/Container";
import { Trash2, Users } from "lucide-react";
import { useState, useEffect, memo } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

const Admin = () => {
  const [submitData, setSubmitData] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [electionId, setElectionId] = useState<string | null>(null);
  const { toast, triggerSuccessToast, triggerFailureToast, toastDetailsSet } =
    useToastMessage();
  const navigate = useNavigate();
  const userAdminAccess = useSelector(userIsAdmin);
  const { response, error, triggerRequest } = useAxios();

  useEffect(() => {
    if (!userAdminAccess) {
      navigate("/");
    }
  }, [userAdminAccess, navigate]);

  useEffect(() => {
    if (submitData) {
      const submitForm = async () => {
        await triggerRequest({
          params: {
            method: "POST",
            url: `/api/v1/election/contestants?electionId=${encodeURIComponent(electionId || "")}`,
            data: formData,
            headers: { "Content-Type": "multipart/form-data" },
          },
          useDefaultJsonHeader: false,
        });
        setFormData(null);
        setSubmitData(false);
      };
      submitForm();
    }
  }, [formData, triggerRequest, submitData]);

  useEffect(() => {
    if (response) {
      triggerSuccessToast("New Contestant Successfully Added!!!");
    }
  }, [response, triggerSuccessToast]);

  useEffect(() => {
    if (error) {
      triggerFailureToast(`${error.message}`);
    }
  }, [error, triggerFailureToast]);

  const handleSubmitVals = async () => {
    setSubmitData(true);
  };

  const backgroundImage =
    "linear-gradient(to right, var(--grad-pink-start), var(--grad-orange), var(--grad-yellow), var(--grad-green), var(--grad-violet), var(--grad-purple), var(--grad-pink-end))";

  return (
    <Container backgroundImage={backgroundImage}>
      {toastDetailsSet() && <ToastMessage toast={toast} />}
      <Block type="flex-horz-fs" className="gap-1r mb-2p">
        <Button asChild>
          <Link to="/admin/users">
            <Users aria-hidden="true" />
            Manage users
          </Link>
        </Button>
        <Button asChild>
          <Link to="/admin/elections">
            <Trash2 aria-hidden="true" />
            Delete elections
          </Link>
        </Button>
      </Block>
      <AdminElectionSetup onElectionSelected={setElectionId} />
      {electionId && (
        <>
          <AdminFormDetails
            key={electionId}
            dataSubmitted={submitData}
            setFormData={setFormData}
            setIsDisabled={setIsDisabled}
            electionId={electionId}
          />
          <Block type="flex-horz-sb" className="mb-2p">
            <AdminDataToolTipsBtnsList
              handleSubmitVals={handleSubmitVals}
              isSubmitBtnDisabled={isDisabled}
            />
          </Block>
        </>
      )}
    </Container>
  );
};

export default memo(Admin);
