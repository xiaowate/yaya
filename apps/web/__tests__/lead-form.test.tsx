import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LeadForm } from '@/components/LeadForm';

describe('LeadForm', () => {
  it('shows error when name is empty', async () => {
    const user = userEvent.setup();
    render(<LeadForm formId="test-form" />);

    await user.type(screen.getByLabelText('联系方式'), 'name@example.com');
    await user.click(screen.getByRole('button', { name: '免费领取口语训练计划' }));

    expect(screen.getByText('请输入姓名')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('请先修正表单错误后再提交。');
  });

  it('shows error for invalid contact value', async () => {
    const user = userEvent.setup();
    render(<LeadForm formId="test-form" />);

    await user.type(screen.getByLabelText('姓名'), '小李');
    await user.type(screen.getByLabelText('联系方式'), 'invalid-email');
    await user.click(screen.getByRole('button', { name: '免费领取口语训练计划' }));

    expect(screen.getByText('邮箱格式不正确')).toBeInTheDocument();
  });

  it('submits successfully with valid input', async () => {
    const user = userEvent.setup();
    render(<LeadForm formId="test-form" />);

    await user.type(screen.getByLabelText('姓名'), '小王');
    await user.type(screen.getByLabelText('联系方式'), 'learner@example.com');
    await user.click(screen.getByRole('button', { name: '免费领取口语训练计划' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        '提交成功，我们会在 7 天内给你发送个性化建议。',
      );
    });
  });
});
