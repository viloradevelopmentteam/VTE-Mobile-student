import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/providers/Interceptor.API';
import { useAdminId } from '@/utils/getAdminId';

export type CourseOption = { id: number; courseName: string; isActive: number };
export type Referral = {
  id: number;
  referralCode: string;
  fullName: string;
  phoneNumber: string;
  courseName: string | null;
};
export type NewReferral = { studentCode: string; fullName: string; phoneNumber: string; courseId: number | null };

type CoursePage = { Course: CourseOption[]; total: number };

const PAGE_SIZE = 15;
const unwrap = <T,>(res: any): T => (res?.data?.data ?? res?.data) as T;

export function useMyReferrals() {
  const uid = useAdminId();
  return useQuery({
    queryKey: ['student', 'referrals', uid],
    enabled: !!uid,
    queryFn: async () => unwrap<Referral[]>(await api.get('referral/myReferral')) ?? [],
  });
}

export function useAddReferral() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: NewReferral) =>
      unwrap<{ referralCode: string }[]>(await api.post('referral/addReferral', body)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['student', 'referrals'] }),
  });
}

export function useCourseOptions(search: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ['referralCourses', search],
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      unwrap<CoursePage>(
        await api.get('course/getCourse', {
          params: { page: pageParam, limit: PAGE_SIZE, search: search || undefined },
        }),
      ),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.Course.length, 0);
      return last.Course.length && loaded < last.total ? pages.length + 1 : undefined;
    },
  });
}