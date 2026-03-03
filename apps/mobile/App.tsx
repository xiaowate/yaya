import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  checkinReview,
  completeLesson,
  createDialogueSession,
  createSpeechUploadUrl,
  evaluateSpeech,
  getDashboard,
  getLesson,
  getRoadmap,
  mobileLogin,
  sendDialogueMessage,
  startLesson,
} from './src/api/endpoints';
import {useAuthStore} from './src/store/auth-store';
import {useLearningStore} from './src/store/learning-store';

const queryClient = new QueryClient();

function AppContent() {
  const queryClientRef = useQueryClient();
  const [dialogueInput, setDialogueInput] = useState('I would like a latte.');

  const {accessToken, userProfile, setAuth, logout} = useAuthStore();
  const {
    selectedLessonId,
    dialogueSessionId,
    lastSpeechScore,
    setSelectedLessonId,
    setDialogueSessionId,
    setLastSpeechScore,
    reset,
  } = useLearningStore();

  const roadmapQuery = useQuery({
    queryKey: ['roadmap', accessToken],
    queryFn: () => getRoadmap(accessToken as string),
    enabled: Boolean(accessToken),
  });

  const lessonQuery = useQuery({
    queryKey: ['lesson', accessToken, selectedLessonId],
    queryFn: () => getLesson(accessToken as string, selectedLessonId as string),
    enabled: Boolean(accessToken && selectedLessonId),
  });

  const dashboardQuery = useQuery({
    queryKey: ['dashboard', accessToken],
    queryFn: () => getDashboard(accessToken as string),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (!selectedLessonId && roadmapQuery.data?.currentLessonId) {
      setSelectedLessonId(roadmapQuery.data.currentLessonId);
    }
  }, [
    roadmapQuery.data?.currentLessonId,
    selectedLessonId,
    setSelectedLessonId,
  ]);

  const loginMutation = useMutation({
    mutationFn: () => mobileLogin(`demo_code_${Date.now()}`),
    onSuccess: result => {
      setAuth(result);
    },
  });

  const startLessonMutation = useMutation({
    mutationFn: () =>
      startLesson(accessToken as string, selectedLessonId as string),
  });

  const speechMutation = useMutation({
    mutationFn: async () => {
      const lesson = lessonQuery.data;
      if (!lesson || lesson.sentences.length === 0) {
        throw new Error('当前课时没有可评测句子');
      }

      const upload = await createSpeechUploadUrl(
        accessToken as string,
        'demo.m4a',
      );
      return evaluateSpeech(accessToken as string, {
        lessonId: lesson.id,
        sentenceId: lesson.sentences[0].id,
        audioUrl: upload.fileUrl,
      });
    },
    onSuccess: result => {
      setLastSpeechScore(result.score.overall);
      queryClientRef.invalidateQueries({queryKey: ['dashboard', accessToken]});
    },
  });

  const completeLessonMutation = useMutation({
    mutationFn: () =>
      completeLesson(
        accessToken as string,
        selectedLessonId as string,
        lastSpeechScore ?? 80,
      ),
    onSuccess: async () => {
      await queryClientRef.invalidateQueries({
        queryKey: ['roadmap', accessToken],
      });
      await queryClientRef.invalidateQueries({
        queryKey: ['dashboard', accessToken],
      });
    },
  });

  const createDialogueSessionMutation = useMutation({
    mutationFn: () =>
      createDialogueSession(accessToken as string, selectedLessonId as string),
    onSuccess: result => {
      setDialogueSessionId(result.sessionId);
    },
  });

  const sendDialogueMutation = useMutation({
    mutationFn: () =>
      sendDialogueMessage(
        accessToken as string,
        dialogueSessionId as string,
        dialogueInput,
      ),
  });

  const checkinMutation = useMutation({
    mutationFn: () => checkinReview(accessToken as string),
    onSuccess: () => {
      queryClientRef.invalidateQueries({queryKey: ['dashboard', accessToken]});
    },
  });

  const unlockedLessons = useMemo(
    () =>
      roadmapQuery.data?.courses
        .flatMap(course => course.lessons)
        .filter(lesson => lesson.unlockStatus !== 'locked') ?? [],
    [roadmapQuery.data],
  );

  const onLogout = () => {
    logout();
    reset();
    setDialogueInput('I would like a latte.');
    queryClientRef.clear();
  };

  if (!accessToken) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>英语开口入门</Text>
          <Text style={styles.subTitle}>
            10-15 分钟完成一轮“学句子-跟读-对话”
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => loginMutation.mutate()}
            disabled={loginMutation.isPending}>
            {loginMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>微信一键登录（模拟）</Text>
            )}
          </Pressable>
          {loginMutation.error ? (
            <Text style={styles.errorText}>
              {String((loginMutation.error as Error).message)}
            </Text>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.title}>
                你好，{userProfile?.nickname ?? '学习者'}
              </Text>
              <Text style={styles.subTitle}>
                今日目标 {userProfile?.dailyGoalMinutes ?? 15} 分钟
              </Text>
            </View>
            <Pressable style={styles.ghostButton} onPress={onLogout}>
              <Text style={styles.ghostButtonText}>退出</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. 课程路线图</Text>
          {roadmapQuery.isLoading ? <ActivityIndicator /> : null}
          {unlockedLessons.map(lesson => (
            <Pressable
              key={lesson.lessonId}
              onPress={() => setSelectedLessonId(lesson.lessonId)}
              style={[
                styles.lessonItem,
                selectedLessonId === lesson.lessonId && styles.lessonItemActive,
              ]}>
              <Text style={styles.lessonTitle}>{lesson.title}</Text>
              <Text style={styles.lessonMeta}>
                {lesson.targetPattern} · {lesson.durationMinutes} min ·{' '}
                {lesson.unlockStatus}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. 跟读评测</Text>
          {lessonQuery.data ? (
            <>
              <Text style={styles.lessonTitle}>{lessonQuery.data.title}</Text>
              <Text style={styles.lessonMeta}>
                练习句：{lessonQuery.data.sentences[0]?.text ?? '暂无'}
              </Text>
            </>
          ) : (
            <Text style={styles.lessonMeta}>请选择可学习课时</Text>
          )}

          <View style={styles.inlineButtons}>
            <Pressable
              style={styles.primaryButtonSmall}
              onPress={() => startLessonMutation.mutate()}
              disabled={!selectedLessonId || startLessonMutation.isPending}>
              <Text style={styles.primaryButtonText}>开始课时</Text>
            </Pressable>
            <Pressable
              style={styles.primaryButtonSmall}
              onPress={() => speechMutation.mutate()}
              disabled={!selectedLessonId || speechMutation.isPending}>
              <Text style={styles.primaryButtonText}>提交跟读</Text>
            </Pressable>
            <Pressable
              style={styles.primaryButtonSmall}
              onPress={() => completeLessonMutation.mutate()}
              disabled={!selectedLessonId || completeLessonMutation.isPending}>
              <Text style={styles.primaryButtonText}>完成课时</Text>
            </Pressable>
          </View>

          {speechMutation.data ? (
            <View style={styles.feedbackBox}>
              <Text style={styles.feedbackTitle}>
                跟读总分：{speechMutation.data.score.overall}
              </Text>
              <Text style={styles.feedbackText}>
                {speechMutation.data.suggestion}
              </Text>
              {speechMutation.data.errors.map(item => (
                <Text key={item} style={styles.feedbackText}>
                  • {item}
                </Text>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. AI 场景对话</Text>
          <View style={styles.inlineButtons}>
            <Pressable
              style={styles.primaryButtonSmall}
              onPress={() => createDialogueSessionMutation.mutate()}
              disabled={
                !selectedLessonId || createDialogueSessionMutation.isPending
              }>
              <Text style={styles.primaryButtonText}>创建会话</Text>
            </Pressable>
          </View>

          <TextInput
            value={dialogueInput}
            onChangeText={setDialogueInput}
            style={styles.input}
            placeholder="输入你想说的英文句子"
            placeholderTextColor="#8e8e8e"
          />
          <Pressable
            style={styles.primaryButton}
            onPress={() => {
              if (!dialogueSessionId) {
                Alert.alert('提示', '请先创建会话');
                return;
              }
              sendDialogueMutation.mutate();
            }}
            disabled={sendDialogueMutation.isPending}>
            <Text style={styles.primaryButtonText}>发送并获取纠错</Text>
          </Pressable>

          {sendDialogueMutation.data ? (
            <View style={styles.feedbackBox}>
              <Text style={styles.feedbackTitle}>AI 回复</Text>
              <Text style={styles.feedbackText}>
                {sendDialogueMutation.data.assistantMessage.content}
              </Text>
              <Text style={styles.feedbackText}>
                {sendDialogueMutation.data.assistantMessage.correction}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4. 进度与复习</Text>
          {dashboardQuery.data ? (
            <>
              <Text style={styles.lessonMeta}>
                完成课时：{dashboardQuery.data.completedLessons}/
                {dashboardQuery.data.totalLessons}
              </Text>
              <Text style={styles.lessonMeta}>
                完成率：{dashboardQuery.data.completionRate}%
              </Text>
              <Text style={styles.lessonMeta}>
                连续学习：{dashboardQuery.data.streak.currentDays} 天
              </Text>
            </>
          ) : (
            <Text style={styles.lessonMeta}>加载中...</Text>
          )}
          <Pressable
            style={styles.primaryButton}
            onPress={() => checkinMutation.mutate()}
            disabled={checkinMutation.isPending}>
            <Text style={styles.primaryButtonText}>完成今日复习打卡</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function App(): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6f8',
  },
  scrollContainer: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e6e8ec',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1b1f23',
  },
  subTitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#5e6570',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#1f2430',
  },
  lessonItem: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dfe3ea',
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#fbfcff',
  },
  lessonItemActive: {
    borderColor: '#1278ff',
    backgroundColor: '#eef5ff',
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#17212b',
  },
  lessonMeta: {
    marginTop: 4,
    fontSize: 13,
    color: '#68707d',
  },
  inlineButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  primaryButton: {
    marginTop: 12,
    backgroundColor: '#1278ff',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonSmall: {
    backgroundColor: '#1278ff',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  ghostButton: {
    borderColor: '#c7ced9',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ghostButtonText: {
    color: '#4c5463',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    marginTop: 10,
    borderColor: '#d9dde5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    color: '#20242a',
    fontSize: 14,
    backgroundColor: '#fff',
  },
  feedbackBox: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f2f8ff',
    borderColor: '#d7e8ff',
    borderWidth: 1,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    color: '#1a3f74',
  },
  feedbackText: {
    fontSize: 13,
    color: '#2b4d78',
    marginBottom: 4,
  },
  errorText: {
    marginTop: 10,
    color: '#c73737',
    fontSize: 13,
  },
});

export default App;
